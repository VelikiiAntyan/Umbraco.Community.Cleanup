using System.Diagnostics;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core.Strings;
using Umbraco.Cms.Infrastructure.ModelsBuilder;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.UnusedProperties.Models;
using Umbraco.Community.Cleanup.UnpublishedPages;
using UmbracoConventions = Umbraco.Cms.Core.Constants.Conventions;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public interface IUnusedPropertyUseFinder
    {
        UnusedPropertyUses GetUses(PropertySchema schema);
    }

    public class UnusedPropertyUses
    {
        private readonly IReadOnlySet<string> _codeLiterals;
        private readonly IReadOnlySet<string> _viewLiterals;
        private readonly HashSet<string> _modelReads;
        private readonly UnusedPropertyFileWords _fileWords;
        private readonly HashSet<string> _settingTexts;
        private readonly HashSet<string> _collectionColumnAliases;
        private readonly HashSet<string> _labelUses;
        private readonly HashSet<int> _memberCanEditPropertyTypeIds;

        public UnusedPropertyUses(
            IReadOnlySet<string> codeLiterals,
            IReadOnlySet<string> viewLiterals,
            HashSet<string> modelReads,
            UnusedPropertyFileWords fileWords,
            HashSet<string> settingTexts,
            HashSet<string> collectionColumnAliases,
            HashSet<string> labelUses,
            HashSet<int> memberCanEditPropertyTypeIds)
        {
            _codeLiterals = codeLiterals;
            _viewLiterals = viewLiterals;
            _modelReads = modelReads;
            _fileWords = fileWords;
            _settingTexts = settingTexts;
            _collectionColumnAliases = collectionColumnAliases;
            _labelUses = labelUses;
            _memberCanEditPropertyTypeIds = memberCanEditPropertyTypeIds;
        }

        public bool IsUsed(PropertyTypeRowModel propertyType)
        {
            string alias = propertyType.Alias;

            bool isUsed = _codeLiterals.Contains(alias)
                || _viewLiterals.Contains(alias)
                || _modelReads.Contains(alias)
                || _fileWords.JsonStrings.Contains(alias)
                || _fileWords.AppPluginsWords.Contains(alias)
                || _settingTexts.Contains(alias)
                || _collectionColumnAliases.Contains(alias)
                || _labelUses.Contains(UnusedPropertyUseFinder.GetLabelUseKey(propertyType.ContentTypeId, alias))
                || _memberCanEditPropertyTypeIds.Contains(propertyType.Id)
                || UnusedPropertyUseFinder.ConventionAliases.Contains(alias);

            return isUsed;
        }
    }

    public class UnusedPropertyFileWords
    {
        public HashSet<string> JsonStrings { get; set; } = new(StringComparer.OrdinalIgnoreCase);

        public HashSet<string> AppPluginsWords { get; set; } = new(StringComparer.OrdinalIgnoreCase);
    }

    public class UnusedPropertyUseFinder : IUnusedPropertyUseFinder
    {
        private const string _jsonFilePattern = "*.json";
        private const string _nodeModulesFolder = "node_modules";
        private const string _appPluginsFolder = "App_Plugins";
        private const string _ownAppPluginsFolder = "UmbracoCommunityCleanup";
        private const string _ownSettingsPrefix = "UmbracoCommunityCleanup:";
        private const string _umbracoSettingsPrefix = "Umbraco:CMS:";
        private const string _keepPagesSettingPrefix = UnpublishedPagesConfiguration.ConfigurationName + ":" + nameof(UnpublishedPagesConfiguration.KeepPagesWithValueIn) + ":";
        private const string _umbracoDataFolder = "umbraco";
        private const string _blockElementTypeKey = "contentElementTypeKey";
        private const string _blockSettingsTypeKey = "settingsElementTypeKey";
        private const string _blockLabel = "label";
        private const string _collectionColumns = "includeProperties";
        private const string _collectionColumnAlias = "alias";
        private const string _collectionColumnIsSystem = "isSystem";
        private const string _staticGetterPrefix = "Get";

        private static readonly List<string> _skippedJsonFileSuffixes = new List<string>
        {
            ".deps.json",
            ".runtimeconfig.json",
            "umbraco-package-schema.json"
        };

        private static readonly List<string> _skippedJsonFilePrefixes = new List<string>
        {
            "appsettings",
            "package",
            "tsconfig"
        };

        private const string _staticWebAssetsFileNamePart = ".staticwebassets.";

        private static readonly HashSet<string> _appPluginsExtensions = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            ".js",
            ".json",
            ".html"
        };

        private static readonly JsonDocumentOptions _jsonOptions = new JsonDocumentOptions
        {
            AllowTrailingCommas = true,
            CommentHandling = JsonCommentHandling.Skip
        };

        private static readonly EnumerationOptions _fileOptions = new EnumerationOptions
        {
            IgnoreInaccessible = true,
            AttributesToSkip = 0
        };

        private static readonly EnumerationOptions _folderOptions = new EnumerationOptions
        {
            IgnoreInaccessible = true,
            AttributesToSkip = FileAttributes.ReparsePoint
        };

        private static readonly Regex _wordRegex = new Regex(@"[A-Za-z0-9_\-]+", RegexOptions.Compiled);
        private static readonly Regex _ufmValueRegex = new Regex(@"\{\s*(?:=|(?:umbValue|umbContentName|umbLink|umbMemberName)\s*:)\s*([A-Za-z0-9_]+)", RegexOptions.Compiled | RegexOptions.IgnoreCase);
        private static readonly Regex _angularValueRegex = new Regex(@"\{\{\s*([A-Za-z0-9_]+)", RegexOptions.Compiled);
        private static readonly Regex _ufmExpressionRegex = new Regex(@"\$\{([^}]*)\}", RegexOptions.Compiled);
        private static readonly Regex _quotedTextRegex = new Regex("'[^']*'|\"[^\"]*\"|`[^`]*`", RegexOptions.Compiled);
        private static readonly Regex _identifierRegex = new Regex(@"[A-Za-z_][A-Za-z0-9_]*", RegexOptions.Compiled);

        public static readonly HashSet<string> ConventionAliases = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            UmbracoConventions.Content.NaviHide,
            UmbracoConventions.Content.UrlName,
            UmbracoConventions.Content.UrlAlias,
            UmbracoConventions.Content.Redirect,
            UmbracoConventions.Content.InternalRedirectId,
            UmbracoConventions.Media.File,
            UmbracoConventions.Media.Width,
            UmbracoConventions.Media.Height,
            UmbracoConventions.Media.Bytes,
            UmbracoConventions.Media.Extension,
            UmbracoConventions.Member.Comments
        };

        private readonly ICodeLiteralReader _codeLiteralReader;
        private readonly IViewLiteralReader _viewLiteralReader;
        private readonly IUnusedPropertiesSiteCheck _unusedPropertiesSiteCheck;
        private readonly IShortStringHelper _shortStringHelper;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly ILogger<UnusedPropertyUseFinder> _logger;
        private readonly Lazy<UnusedPropertyFileWords> _fileWords;

        public UnusedPropertyUseFinder(
            ICodeLiteralReader codeLiteralReader,
            IViewLiteralReader viewLiteralReader,
            IUnusedPropertiesSiteCheck unusedPropertiesSiteCheck,
            IShortStringHelper shortStringHelper,
            IConfiguration configuration,
            IWebHostEnvironment webHostEnvironment,
            ILogger<UnusedPropertyUseFinder> logger)
        {
            _codeLiteralReader = codeLiteralReader;
            _viewLiteralReader = viewLiteralReader;
            _unusedPropertiesSiteCheck = unusedPropertiesSiteCheck;
            _shortStringHelper = shortStringHelper;
            _configuration = configuration;
            _webHostEnvironment = webHostEnvironment;
            _logger = logger;
            _fileWords = new Lazy<UnusedPropertyFileWords>(ReadFileWords, LazyThreadSafetyMode.PublicationOnly);
        }

        public UnusedPropertyUses GetUses(PropertySchema schema)
        {
            IReadOnlySet<string> codeLiterals = _codeLiteralReader.GetLiterals();
            IReadOnlySet<string> viewLiterals = _viewLiteralReader.GetLiterals();
            HashSet<string> modelReads = GetModelReads(schema);
            UnusedPropertyFileWords fileWords = _fileWords.Value;
            HashSet<string> settingTexts = GetSettingTexts();

            var collectionColumnAliases = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var labelUses = new HashSet<string>();
            foreach (DataTypeRowModel dataType in schema.DataTypes.Values)
            {
                if (string.IsNullOrWhiteSpace(dataType.Config))
                {
                    continue;
                }

                try
                {
                    using JsonDocument document = JsonDocument.Parse(dataType.Config, _jsonOptions);
                    AddConfigurationUses(document.RootElement, schema, collectionColumnAliases, labelUses);
                }
                catch (JsonException ex)
                {
                    _logger.LogDebug(ex, "Skipped the configuration of data type {dataTypeId} in the unused properties check", dataType.Id);
                }
            }

            var uses = new UnusedPropertyUses(
                codeLiterals,
                viewLiterals,
                modelReads,
                fileWords,
                settingTexts,
                collectionColumnAliases,
                labelUses,
                schema.MemberCanEditPropertyTypeIds);

            return uses;
        }

        public static string GetLabelUseKey(int contentTypeId, string alias)
        {
            string key = contentTypeId + ":" + alias.ToLowerInvariant();

            return key;
        }

        private static List<string> GetAliasesInLabel(string label)
        {
            var aliases = new List<string>();

            foreach (Match match in _ufmValueRegex.Matches(label))
            {
                aliases.Add(match.Groups[1].Value);
            }

            foreach (Match match in _angularValueRegex.Matches(label))
            {
                aliases.Add(match.Groups[1].Value);
            }

            foreach (Match match in _ufmExpressionRegex.Matches(label))
            {
                string expression = _quotedTextRegex.Replace(match.Groups[1].Value, " ");
                foreach (Match identifier in _identifierRegex.Matches(expression))
                {
                    aliases.Add(identifier.Value);
                }
            }

            return aliases;
        }

        private static void AddConfigurationUses(JsonElement element, PropertySchema schema, HashSet<string> collectionColumnAliases, HashSet<string> labelUses)
        {
            if (element.ValueKind == JsonValueKind.Array)
            {
                foreach (JsonElement item in element.EnumerateArray())
                {
                    AddConfigurationUses(item, schema, collectionColumnAliases, labelUses);
                }

                return;
            }

            if (element.ValueKind != JsonValueKind.Object)
            {
                return;
            }

            bool hasElementType = element.TryGetProperty(_blockElementTypeKey, out JsonElement elementTypeKey);
            bool hasLabel = element.TryGetProperty(_blockLabel, out JsonElement label);
            if (hasElementType && hasLabel && label.ValueKind == JsonValueKind.String)
            {
                AddLabelUses(elementTypeKey, label.GetString(), schema, labelUses);

                // A label reads the settings of the block as $settings.alias
                if (element.TryGetProperty(_blockSettingsTypeKey, out JsonElement settingsTypeKey))
                {
                    AddLabelUses(settingsTypeKey, label.GetString(), schema, labelUses);
                }
            }

            bool hasColumns = element.TryGetProperty(_collectionColumns, out JsonElement columns);
            if (hasColumns && columns.ValueKind == JsonValueKind.Array)
            {
                AddCollectionColumns(columns, collectionColumnAliases);
            }

            foreach (JsonProperty property in element.EnumerateObject())
            {
                AddConfigurationUses(property.Value, schema, collectionColumnAliases, labelUses);
            }
        }

        private static void AddLabelUses(JsonElement elementTypeKey, string? label, PropertySchema schema, HashSet<string> labelUses)
        {
            if (string.IsNullOrWhiteSpace(label) || elementTypeKey.ValueKind != JsonValueKind.String)
            {
                return;
            }

            bool isKey = Guid.TryParse(elementTypeKey.GetString(), out Guid key);
            if (isKey == false)
            {
                return;
            }

            bool isKnownType = schema.ContentTypeIdsByKey.TryGetValue(key, out int elementTypeId);
            if (isKnownType == false)
            {
                return;
            }

            List<string> aliases = GetAliasesInLabel(label);
            HashSet<int> typeIds = schema.GetCompositionClosure(elementTypeId);
            foreach (int typeId in typeIds)
            {
                foreach (string alias in aliases)
                {
                    labelUses.Add(GetLabelUseKey(typeId, alias));
                }
            }
        }

        private static void AddCollectionColumns(JsonElement columns, HashSet<string> collectionColumnAliases)
        {
            foreach (JsonElement column in columns.EnumerateArray())
            {
                if (column.ValueKind != JsonValueKind.Object)
                {
                    continue;
                }

                bool hasAlias = column.TryGetProperty(_collectionColumnAlias, out JsonElement alias);
                if (hasAlias == false || alias.ValueKind != JsonValueKind.String)
                {
                    continue;
                }

                bool isSystem = false;
                if (column.TryGetProperty(_collectionColumnIsSystem, out JsonElement isSystemValue))
                {
                    isSystem = isSystemValue.ValueKind == JsonValueKind.True
                        || (isSystemValue.ValueKind == JsonValueKind.Number && isSystemValue.GetDecimal() != 0);
                }

                if (isSystem == false)
                {
                    collectionColumnAliases.Add(alias.GetString() ?? string.Empty);
                }
            }
        }

        // The aliases of the properties that something reads by their name in a model, for example Model.HeroTitle
        private HashSet<string> GetModelReads(PropertySchema schema)
        {
            var modelReads = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            if (_unusedPropertiesSiteCheck.HasModels() == false)
            {
                return modelReads;
            }

            IReadOnlyDictionary<string, HashSet<string>> compiledNames = _codeLiteralReader.GetModelNames();
            IReadOnlySet<string> codeLiterals = _codeLiteralReader.GetLiterals();
            IReadOnlySet<string> codePropertyNames = _codeLiteralReader.GetPropertyNames();
            IReadOnlySet<string> viewWords = _viewLiteralReader.GetWords();

            IEnumerable<string> aliases = schema.PropertyTypes
                .Select(x => x.Alias)
                .Distinct(StringComparer.OrdinalIgnoreCase);

            foreach (string alias in aliases)
            {
                // Umbraco makes the name from the alias. A compiled model can still have an older name
                string modelName = UmbracoServices.GetClrName(_shortStringHelper, null, alias);
                IEnumerable<string> otherNames = compiledNames.TryGetValue(alias, out HashSet<string>? names)
                    ? names
                    : new[] { _staticGetterPrefix + modelName };

                bool isRead = otherNames.Prepend(modelName).Any(x => viewWords.Contains(x) || codePropertyNames.Contains(x) || codeLiterals.Contains(x));
                if (isRead)
                {
                    modelReads.Add(alias);
                }
            }

            return modelReads;
        }

        // The names and the values: a map of fields can have the alias on either side
        private HashSet<string> GetSettingTexts()
        {
            var texts = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (KeyValuePair<string, string?> setting in _configuration.AsEnumerable())
            {
                bool isOwnSetting = setting.Key.StartsWith(_ownSettingsPrefix, StringComparison.OrdinalIgnoreCase);
                bool isKeepPagesSetting = setting.Key.StartsWith(_keepPagesSettingPrefix, StringComparison.OrdinalIgnoreCase);
                if (isOwnSetting && isKeepPagesSetting == false)
                {
                    continue;
                }

                // Umbraco gives its settings their names, for example "Content", so there a name is not an alias
                bool isUmbracoSetting = setting.Key.StartsWith(_umbracoSettingsPrefix, StringComparison.OrdinalIgnoreCase);
                if (isUmbracoSetting == false)
                {
                    texts.Add(ConfigurationPath.GetSectionKey(setting.Key));
                }

                if (string.IsNullOrWhiteSpace(setting.Value) == false)
                {
                    texts.Add(setting.Value.Trim());
                }
            }

            return texts;
        }

        private UnusedPropertyFileWords ReadFileWords()
        {
            var stopwatch = Stopwatch.StartNew();
            var fileWords = new UnusedPropertyFileWords();

            int jsonFileCount = AddJsonStrings(fileWords.JsonStrings);

            int appPluginsFileCount = 0;
            appPluginsFileCount += AddAppPluginsWords(_webHostEnvironment.WebRootFileProvider, fileWords.AppPluginsWords);
            appPluginsFileCount += AddAppPluginsWords(_webHostEnvironment.ContentRootFileProvider, fileWords.AppPluginsWords);

            stopwatch.Stop();

            _logger.LogInformation(
                "Unused properties check read {jsonFileCount} JSON files and {appPluginsFileCount} App_Plugins files in {milliseconds} ms",
                jsonFileCount,
                appPluginsFileCount,
                stopwatch.ElapsedMilliseconds);

            return fileWords;
        }

        private int AddJsonStrings(HashSet<string> jsonStrings)
        {
            var skippedFolders = new List<string>
            {
                GetFolderPath(Path.Combine(_webHostEnvironment.ContentRootPath, _umbracoDataFolder))
            };

            if (string.IsNullOrEmpty(_webHostEnvironment.WebRootPath) == false)
            {
                skippedFolders.Add(GetFolderPath(_webHostEnvironment.WebRootPath));
            }

            int count = 0;
            var pendingFolders = new Stack<string>();
            pendingFolders.Push(AppContext.BaseDirectory);
            while (pendingFolders.Count > 0)
            {
                string folder = pendingFolders.Pop();

                List<string> subfolders;
                List<string> paths;
                try
                {
                    subfolders = Directory.EnumerateDirectories(folder, "*", _folderOptions).ToList();
                    paths = Directory.EnumerateFiles(folder, _jsonFilePattern, _fileOptions).ToList();
                }
                catch (Exception ex)
                {
                    _logger.LogDebug(ex, "Skipped the folder {folder} in the unused properties check", folder);
                    continue;
                }

                foreach (string subfolder in subfolders)
                {
                    bool isSkipped = IsSkippedFolder(subfolder, skippedFolders);
                    if (isSkipped == false)
                    {
                        pendingFolders.Push(subfolder);
                    }
                }

                foreach (string path in paths)
                {
                    if (IsSkippedJsonFile(path))
                    {
                        continue;
                    }

                    try
                    {
                        string text = File.ReadAllText(path);
                        using JsonDocument document = JsonDocument.Parse(text, _jsonOptions);
                        AddJsonStrings(document.RootElement, jsonStrings);
                        count++;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogDebug(ex, "Skipped {path} in the unused properties check", path);
                    }
                }
            }

            return count;
        }

        private static string GetFolderPath(string folder)
        {
            string folderPath = Path.TrimEndingDirectorySeparator(Path.GetFullPath(folder));

            return folderPath;
        }

        private static bool IsSkippedFolder(string folder, List<string> skippedFolders)
        {
            string folderName = Path.GetFileName(folder);
            if (string.Equals(folderName, _nodeModulesFolder, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }

            string folderPath = GetFolderPath(folder);
            foreach (string skippedFolder in skippedFolders)
            {
                if (string.Equals(folderPath, skippedFolder, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }

            return false;
        }

        private static bool IsSkippedJsonFile(string path)
        {
            string fileName = Path.GetFileName(path);

            foreach (string suffix in _skippedJsonFileSuffixes)
            {
                if (fileName.EndsWith(suffix, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }

            foreach (string prefix in _skippedJsonFilePrefixes)
            {
                if (fileName.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
            }

            bool isStaticWebAssetsFile = fileName.Contains(_staticWebAssetsFileNamePart, StringComparison.OrdinalIgnoreCase);

            return isStaticWebAssetsFile;
        }

        // The names and the text values, as for the settings
        private static void AddJsonStrings(JsonElement element, HashSet<string> strings)
        {
            switch (element.ValueKind)
            {
                case JsonValueKind.String:
                    strings.Add(element.GetString() ?? string.Empty);
                    break;
                case JsonValueKind.Array:
                    foreach (JsonElement item in element.EnumerateArray())
                    {
                        AddJsonStrings(item, strings);
                    }

                    break;
                case JsonValueKind.Object:
                    foreach (JsonProperty property in element.EnumerateObject())
                    {
                        strings.Add(property.Name);
                        AddJsonStrings(property.Value, strings);
                    }

                    break;
            }
        }

        private int AddAppPluginsWords(IFileProvider? fileProvider, HashSet<string> words)
        {
            if (fileProvider == null)
            {
                return 0;
            }

            int count = 0;
            var pendingFolders = new Stack<string>();
            pendingFolders.Push(_appPluginsFolder);
            while (pendingFolders.Count > 0)
            {
                string folder = pendingFolders.Pop();
                IDirectoryContents contents = fileProvider.GetDirectoryContents(folder);
                if (contents.Exists == false)
                {
                    continue;
                }

                foreach (IFileInfo file in contents)
                {
                    string subpath = folder + "/" + file.Name;
                    if (file.IsDirectory)
                    {
                        bool isOwnFolder = folder == _appPluginsFolder
                            && string.Equals(file.Name, _ownAppPluginsFolder, StringComparison.OrdinalIgnoreCase);

                        if (isOwnFolder == false)
                        {
                            pendingFolders.Push(subpath);
                        }

                        continue;
                    }

                    string extension = Path.GetExtension(file.Name);
                    if (_appPluginsExtensions.Contains(extension) == false)
                    {
                        continue;
                    }

                    try
                    {
                        using Stream stream = file.CreateReadStream();
                        using var reader = new StreamReader(stream);
                        string text = reader.ReadToEnd();
                        foreach (Match match in _wordRegex.Matches(text))
                        {
                            words.Add(match.Value);
                        }

                        count++;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "Could not read {path} in the unused properties check", subpath);
                    }
                }
            }

            return count;
        }
    }
}
