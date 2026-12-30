using System.Collections.Immutable;
using System.Diagnostics;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Reflection.PortableExecutable;
using System.Text;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public interface ICodeLiteralReader
    {
        IReadOnlySet<string> GetLiterals();

        IReadOnlySet<string> GetDictionaryKeyStarts();

        // The names in the generated models of the site by alias, empty when no DLL has such models
        IReadOnlyDictionary<string, HashSet<string>> GetModelNames();

        // The names of the properties that the code reads or declares outside the generated models. Only of the DLLs that can read a model
        IReadOnlySet<string> GetPropertyNames();

        IReadOnlyList<string> GetAssemblyNames();

        // Every text of every DLL by the name of its file, also of the DLLs that the scan leaves out and with the files inside a DLL
        IEnumerable<KeyValuePair<string, HashSet<string>>> ReadAllTexts();
    }

    public class CodeLiteralReader : ICodeLiteralReader
    {
        private const string _umbracoCompany = "Umbraco HQ";
        private const string _assembliesSetting = CodeScanConfiguration.ConfigurationName + ":" + nameof(CodeScanConfiguration.Assemblies);
        private const string _assemblyCompanyAttribute = "AssemblyCompanyAttribute";
        private const string _getterPrefix = "get_";
        private const string _staticGetterPrefix = "Get";

        private readonly CodeScanConfiguration _configuration;
        private readonly ILogger<CodeLiteralReader> _logger;
        private readonly Lazy<CodeTextsModel> _texts;
        private readonly Lazy<List<AssemblyFileModel>> _assemblyFiles;
        private readonly Lazy<Dictionary<string, HashSet<string>>> _modelNames;

        public CodeLiteralReader(IOptions<CodeScanConfiguration> configuration, ILogger<CodeLiteralReader> logger)
        {
            _configuration = configuration.Value;
            _logger = logger;
            _texts = new Lazy<CodeTextsModel>(ReadTexts, LazyThreadSafetyMode.ExecutionAndPublication);
            _assemblyFiles = new Lazy<List<AssemblyFileModel>>(ReadAssemblyFiles, LazyThreadSafetyMode.ExecutionAndPublication);
            _modelNames = new Lazy<Dictionary<string, HashSet<string>>>(JoinModelNames, LazyThreadSafetyMode.ExecutionAndPublication);
        }

        public IReadOnlySet<string> GetLiterals()
        {
            return _texts.Value.Literals;
        }

        public IReadOnlySet<string> GetDictionaryKeyStarts()
        {
            return _texts.Value.DictionaryKeyStarts;
        }

        public IReadOnlyDictionary<string, HashSet<string>> GetModelNames()
        {
            return _modelNames.Value;
        }

        public IReadOnlySet<string> GetPropertyNames()
        {
            return _texts.Value.PropertyNames;
        }

        public IReadOnlyList<string> GetAssemblyNames()
        {
            List<string> names = _assemblyFiles.Value
                .Select(x => x.Name)
                .ToList();

            return names;
        }

        public IEnumerable<KeyValuePair<string, HashSet<string>>> ReadAllTexts()
        {
            foreach (AssemblyFileModel assembly in _assemblyFiles.Value)
            {
                var texts = new HashSet<string>();
                try
                {
                    using FileStream stream = File.OpenRead(assembly.Path);
                    using var peReader = new PEReader(stream);
                    MetadataReader reader = peReader.GetMetadataReader();

                    AddUserStrings(reader, texts);
                    AddResources(peReader, texts);
                    AddConstants(reader, null, texts);
                    AttributeTextFinder.AddFromAssembly(reader, null, texts);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Could not read all texts of {assembly}", assembly.Name);
                }

                yield return KeyValuePair.Create(Path.GetFileName(assembly.Path), texts);
            }
        }

        private CodeTextsModel ReadTexts()
        {
            var stopwatch = Stopwatch.StartNew();

            List<AssemblyFileModel> assemblies = _assemblyFiles.Value;
            List<AssemblyFileModel> modelAssemblies = SelectModelAssemblies(assemblies);
            List<AssemblyFileModel> scannedAssemblies = SelectAssemblies(assemblies)
                .Union(modelAssemblies)
                .ToList();

            var texts = new CodeTextsModel();
            foreach (AssemblyFileModel assembly in scannedAssemblies)
            {
                try
                {
                    AddTexts(assembly, modelAssemblies.Contains(assembly), texts);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Could not read the string literals of {assembly}", assembly.Name);
                }
            }

            stopwatch.Stop();

            List<string> names = scannedAssemblies
                .Select(x => x.Name)
                .OrderBy(x => x, StringComparer.OrdinalIgnoreCase)
                .ToList();

            _logger.LogInformation(
                "Code scan read {literalCount} string literals from {assemblyCount} assemblies in {milliseconds} ms: {assemblies}",
                texts.Literals.Count,
                names.Count,
                stopwatch.ElapsedMilliseconds,
                string.Join(", ", names));

            return texts;
        }

        private List<AssemblyFileModel> ReadAssemblyFiles()
        {
            var assemblies = new List<AssemblyFileModel>();
            foreach (string path in Directory.EnumerateFiles(AppContext.BaseDirectory, "*.dll"))
            {
                try
                {
                    AssemblyFileModel? assembly = ReadAssemblyFile(path);
                    if (assembly != null)
                    {
                        assemblies.Add(assembly);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Could not open {path} in the code scan", path);
                }
            }

            return assemblies;
        }

        private static AssemblyFileModel? ReadAssemblyFile(string path)
        {
            using FileStream stream = File.OpenRead(path);
            using var peReader = new PEReader(stream);
            if (peReader.HasMetadata == false)
            {
                return null;
            }

            MetadataReader reader = peReader.GetMetadataReader();
            if (reader.IsAssembly == false)
            {
                return null;
            }

            AssemblyDefinition definition = reader.GetAssemblyDefinition();

            var references = new List<string>();
            foreach (AssemblyReferenceHandle handle in reader.AssemblyReferences)
            {
                references.Add(reader.GetString(reader.GetAssemblyReference(handle).Name));
            }

            var assembly = new AssemblyFileModel
            {
                Name = reader.GetString(definition.Name),
                Path = path,
                Company = AttributeReader.GetText(reader, definition.GetCustomAttributes(), _assemblyCompanyAttribute),
                References = references,
                Models = GeneratedModelReader.Read(reader)
            };

            return assembly;
        }

        private Dictionary<string, HashSet<string>> JoinModelNames()
        {
            Dictionary<string, HashSet<string>> namesByAlias = _assemblyFiles.Value
                .Where(x => x.Models != null)
                .SelectMany(x => x.Models!.NamesByAlias)
                .GroupBy(x => x.Key, StringComparer.OrdinalIgnoreCase)
                .ToDictionary(x => x.Key, x => x.SelectMany(y => y.Value).ToHashSet(), StringComparer.OrdinalIgnoreCase);

            return namesByAlias;
        }

        // The DLLs that can read a generated model: those that hold models or an interface of a model, and every DLL that references one of them.
        // Such a DLL does not have to reference Umbraco, and without it a property in use would look unused, so the setting does not leave it out
        private static List<AssemblyFileModel> SelectModelAssemblies(List<AssemblyFileModel> assemblies)
        {
            List<GeneratedModels> models = assemblies
                .Where(x => x.Models != null)
                .Select(x => x.Models!)
                .ToList();

            var selectedAssemblies = new HashSet<AssemblyFileModel>();
            List<AssemblyFileModel> newAssemblies = assemblies
                .Where(x => x.Models != null || models.Any(y => y.InterfaceAssemblies.Contains(x.Name)))
                .Where(x => IsUmbracoAssembly(x) == false)
                .ToList();

            while (newAssemblies.Count > 0)
            {
                selectedAssemblies.UnionWith(newAssemblies);
                HashSet<string> newNames = newAssemblies
                    .Select(x => x.Name)
                    .ToHashSet(StringComparer.OrdinalIgnoreCase);

                newAssemblies = assemblies
                    .Where(x => selectedAssemblies.Contains(x) == false && x.References.Any(newNames.Contains))
                    .ToList();
            }

            return selectedAssemblies.ToList();
        }

        private List<AssemblyFileModel> SelectAssemblies(List<AssemblyFileModel> assemblies)
        {
            if (_configuration.Assemblies.Count > 0)
            {
                var configuredNames = new HashSet<string>(_configuration.Assemblies.Select(x => x.Trim()), StringComparer.OrdinalIgnoreCase);
                List<AssemblyFileModel> configuredAssemblies = assemblies
                    .Where(x => configuredNames.Contains(x.Name))
                    .ToList();

                List<string> foundNames = configuredAssemblies
                    .Select(x => x.Name)
                    .ToList();

                List<string> missingNames = configuredNames
                    .Except(foundNames, StringComparer.OrdinalIgnoreCase)
                    .ToList();

                foreach (string name in missingNames)
                {
                    _logger.LogWarning("The assembly {assembly} set in {setting} was not found, skipping", name, _assembliesSetting);
                }

                if (configuredAssemblies.Count > 0)
                {
                    return configuredAssemblies;
                }

                _logger.LogWarning("None of the assemblies set in {setting} was found, scanning the site assemblies that reference Umbraco instead", _assembliesSetting);
            }

            var umbracoAssemblyNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (AssemblyFileModel assembly in assemblies)
            {
                if (IsUmbracoAssembly(assembly))
                {
                    umbracoAssemblyNames.Add(assembly.Name);
                }
            }

            string? ownName = typeof(CodeLiteralReader).Assembly.GetName().Name;

            List<AssemblyFileModel> selectedAssemblies = assemblies
                .Where(x => IsUmbracoAssembly(x) == false)
                .Where(x => string.Equals(x.Name, ownName, StringComparison.OrdinalIgnoreCase) == false)
                .Where(x => x.References.Any(umbracoAssemblyNames.Contains))
                .ToList();

            return selectedAssemblies;
        }

        private static bool IsUmbracoAssembly(AssemblyFileModel assembly)
        {
            return string.Equals(assembly.Company, _umbracoCompany, StringComparison.OrdinalIgnoreCase);
        }

        private void AddTexts(AssemblyFileModel assembly, bool canReadModels, CodeTextsModel texts)
        {
            using FileStream stream = File.OpenRead(assembly.Path);
            using var peReader = new PEReader(stream);
            MetadataReader reader = peReader.GetMetadataReader();

            if (canReadModels)
            {
                try
                {
                    AddMethodTexts(peReader, reader, assembly.Models, texts);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Could not read the code of {assembly}, so every property of the generated models counts as used", assembly.Name);
                    AddUserStrings(reader, texts.Literals);
                    texts.Literals.UnionWith(_modelNames.Value.Keys);
                }
            }
            else
            {
                AddUserStrings(reader, texts.Literals);
            }

            AddConstants(reader, assembly.Models, texts.Literals);
            AttributeTextFinder.AddFromAssembly(reader, assembly.Models, texts.Literals);
            DictionaryKeyStartFinder.AddFromAssembly(peReader, reader, texts.DictionaryKeyStarts);
        }

        private static void AddUserStrings(MetadataReader reader, HashSet<string> literals)
        {
            UserStringHandle userString = MetadataTokens.UserStringHandle(1);
            while (userString.IsNil == false)
            {
                literals.Add(reader.GetUserString(userString));
                userString = reader.GetNextHandle(userString);
            }
        }

        private static void AddConstants(MetadataReader reader, GeneratedModels? models, HashSet<string> literals)
        {
            int constantCount = reader.GetTableRowCount(TableIndex.Constant);
            for (int row = 1; row <= constantCount; row++)
            {
                Constant constant = reader.GetConstant(MetadataTokens.ConstantHandle(row));
                bool isOfModel = models?.Members.Contains(constant.Parent) == true;
                if (constant.TypeCode != ConstantTypeCode.String || isOfModel)
                {
                    continue;
                }

                BlobReader value = reader.GetBlobReader(constant.Value);
                literals.Add(value.ReadUTF16(value.Length));
            }
        }

        // The files inside the DLL as one text, for example templates of emails
        private static void AddResources(PEReader peReader, HashSet<string> texts)
        {
            DirectoryEntry resources = peReader.PEHeaders.CorHeader!.ResourcesDirectory;
            if (resources.Size > 0)
            {
                ImmutableArray<byte> content = peReader.GetSectionData(resources.RelativeVirtualAddress).GetContent(0, resources.Size);
                texts.Add(Encoding.UTF8.GetString(content.AsSpan()));
            }
        }

        private static void AddMethodTexts(PEReader peReader, MetadataReader reader, GeneratedModels? models, CodeTextsModel texts)
        {
            foreach (MethodDefinitionHandle handle in reader.MethodDefinitions)
            {
                if (models?.Members.Contains(handle) == true)
                {
                    continue;
                }

                foreach (MethodCodeItem item in MethodCodeReader.Read(peReader, reader, handle))
                {
                    if (item.Text != null)
                    {
                        texts.Literals.Add(item.Text);
                        continue;
                    }

                    string methodName = MethodCodeReader.GetMethodName(reader, item.Method).Split('.', 2)[1];
                    if (methodName.StartsWith(_getterPrefix, StringComparison.Ordinal))
                    {
                        texts.PropertyNames.Add(methodName[_getterPrefix.Length..]);
                    }
                    else if (methodName.StartsWith(_staticGetterPrefix, StringComparison.Ordinal))
                    {
                        texts.PropertyNames.Add(methodName);
                    }
                }
            }

            // A mapper copies a model to a class of the site by the names of the properties, and no code reads the model then
            foreach (PropertyDefinitionHandle handle in reader.PropertyDefinitions)
            {
                PropertyDefinition property = reader.GetPropertyDefinition(handle);
                if (GeneratedModelReader.IsGenerated(reader, property.GetCustomAttributes()) == false)
                {
                    texts.PropertyNames.Add(reader.GetString(property.Name));
                }
            }
        }

        private class CodeTextsModel
        {
            public HashSet<string> Literals { get; } = new(StringComparer.OrdinalIgnoreCase);

            public HashSet<string> DictionaryKeyStarts { get; } = new(StringComparer.OrdinalIgnoreCase);

            public HashSet<string> PropertyNames { get; } = new(StringComparer.OrdinalIgnoreCase);
        }

        private class AssemblyFileModel
        {
            public string Name { get; set; } = string.Empty;

            public string Path { get; set; } = string.Empty;

            public string? Company { get; set; }

            public List<string> References { get; set; } = new();

            public GeneratedModels? Models { get; set; }
        }
    }
}
