using System.Diagnostics;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Reflection.PortableExecutable;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public interface ICodeLiteralReader
    {
        IReadOnlySet<string> GetLiterals();

        IReadOnlySet<string> GetDictionaryKeyStarts();

        IReadOnlyList<string> GetAssemblyNames();
    }

    public class CodeLiteralReader : ICodeLiteralReader
    {
        private const string _umbracoCompany = "Umbraco HQ";
        private const string _assembliesSetting = CodeScanConfiguration.ConfigurationName + ":" + nameof(CodeScanConfiguration.Assemblies);
        private const string _assemblyCompanyAttribute = "AssemblyCompanyAttribute";

        private readonly CodeScanConfiguration _configuration;
        private readonly ILogger<CodeLiteralReader> _logger;
        private readonly Lazy<CodeTextsModel> _texts;
        private readonly Lazy<List<AssemblyFileModel>> _assemblyFiles;

        public CodeLiteralReader(IOptions<CodeScanConfiguration> configuration, ILogger<CodeLiteralReader> logger)
        {
            _configuration = configuration.Value;
            _logger = logger;
            _texts = new Lazy<CodeTextsModel>(ReadTexts, LazyThreadSafetyMode.ExecutionAndPublication);
            _assemblyFiles = new Lazy<List<AssemblyFileModel>>(ReadAssemblyFiles, LazyThreadSafetyMode.ExecutionAndPublication);
        }

        public IReadOnlySet<string> GetLiterals()
        {
            return _texts.Value.Literals;
        }

        public IReadOnlySet<string> GetDictionaryKeyStarts()
        {
            return _texts.Value.DictionaryKeyStarts;
        }

        public IReadOnlyList<string> GetAssemblyNames()
        {
            List<string> names = _assemblyFiles.Value
                .Select(x => x.Name)
                .ToList();

            return names;
        }

        private CodeTextsModel ReadTexts()
        {
            var stopwatch = Stopwatch.StartNew();

            List<AssemblyFileModel> assemblies = _assemblyFiles.Value;
            List<AssemblyFileModel> scannedAssemblies = SelectAssemblies(assemblies);

            var texts = new CodeTextsModel();
            foreach (AssemblyFileModel assembly in scannedAssemblies)
            {
                try
                {
                    AddTexts(assembly.Path, texts);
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
                    _logger.LogDebug(ex, "Skipped {path} in the code scan", path);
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
                Company = GetCompany(reader, definition),
                References = references
            };

            return assembly;
        }

        private static string? GetCompany(MetadataReader reader, AssemblyDefinition definition)
        {
            foreach (CustomAttributeHandle handle in definition.GetCustomAttributes())
            {
                CustomAttribute attribute = reader.GetCustomAttribute(handle);
                if (attribute.Constructor.Kind != HandleKind.MemberReference)
                {
                    continue;
                }

                MemberReference constructor = reader.GetMemberReference((MemberReferenceHandle)attribute.Constructor);
                if (constructor.Parent.Kind != HandleKind.TypeReference)
                {
                    continue;
                }

                TypeReference type = reader.GetTypeReference((TypeReferenceHandle)constructor.Parent);
                string typeName = reader.GetString(type.Name);
                if (typeName != _assemblyCompanyAttribute)
                {
                    continue;
                }

                BlobReader value = reader.GetBlobReader(attribute.Value);
                value.ReadUInt16();
                string? company = value.ReadSerializedString();

                return company;
            }

            return null;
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

        private static void AddTexts(string path, CodeTextsModel texts)
        {
            using FileStream stream = File.OpenRead(path);
            using var peReader = new PEReader(stream);
            MetadataReader reader = peReader.GetMetadataReader();

            UserStringHandle userString = MetadataTokens.UserStringHandle(1);
            while (userString.IsNil == false)
            {
                texts.Literals.Add(reader.GetUserString(userString));
                userString = reader.GetNextHandle(userString);
            }

            int constantCount = reader.GetTableRowCount(TableIndex.Constant);
            for (int row = 1; row <= constantCount; row++)
            {
                Constant constant = reader.GetConstant(MetadataTokens.ConstantHandle(row));
                if (constant.TypeCode != ConstantTypeCode.String)
                {
                    continue;
                }

                BlobReader value = reader.GetBlobReader(constant.Value);
                texts.Literals.Add(value.ReadUTF16(value.Length));
            }

            AttributeTextFinder.AddFromAssembly(reader, texts.Literals);
            DictionaryKeyStartFinder.AddFromAssembly(peReader, reader, texts.DictionaryKeyStarts);
        }

        private class CodeTextsModel
        {
            public HashSet<string> Literals { get; } = new(StringComparer.OrdinalIgnoreCase);

            public HashSet<string> DictionaryKeyStarts { get; } = new(StringComparer.OrdinalIgnoreCase);
        }

        private class AssemblyFileModel
        {
            public string Name { get; set; } = string.Empty;

            public string Path { get; set; } = string.Empty;

            public string? Company { get; set; }

            public List<string> References { get; set; } = new();
        }
    }
}
