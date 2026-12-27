using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.References;
using Umbraco.Community.Cleanup.Settings.Models;
using Umbraco.Community.Cleanup.UnpublishedPages;
using Umbraco.Community.Cleanup.UnusedMedia;
using Umbraco.Community.Cleanup.UnusedProperties;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.Settings
{
    public interface ICleanupSettingsService
    {
        CleanupSettingsResponseModel GetSettings();
    }

    public class CleanupSettingsService : ICleanupSettingsService
    {
        private const string _rootName = "UmbracoCommunityCleanup";
        private const string _mediaExtraSources = UnusedMediaConfiguration.ConfigurationName + ":" + nameof(UnusedMediaConfiguration.ExtraSources);
        private const string _pagesExtraSources = UnpublishedPagesConfiguration.ConfigurationName + ":" + nameof(UnpublishedPagesConfiguration.ExtraSources);
        private const string _skipDocumentTypes = UnpublishedPagesConfiguration.ConfigurationName + ":" + nameof(UnpublishedPagesConfiguration.SkipDocumentTypes);
        private const string _keepPagesWithValueIn = UnpublishedPagesConfiguration.ConfigurationName + ":" + nameof(UnpublishedPagesConfiguration.KeepPagesWithValueIn);
        private const string _assemblies = CodeScanConfiguration.ConfigurationName + ":" + nameof(CodeScanConfiguration.Assemblies);
        private const string _skipTabs = UnusedPropertiesConfiguration.ConfigurationName + ":" + nameof(UnusedPropertiesConfiguration.SkipTabs);
        private const string _skipTypes = UnusedPropertiesConfiguration.ConfigurationName + ":" + nameof(UnusedPropertiesConfiguration.SkipTypes);
        private const string _skipProperties = UnusedPropertiesConfiguration.ConfigurationName + ":" + nameof(UnusedPropertiesConfiguration.SkipProperties);

        private static readonly HashSet<string> _extraSourcesNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            _mediaExtraSources,
            _pagesExtraSources
        };

        private static readonly HashSet<string> _knownSectionNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            UnusedMediaConfiguration.ConfigurationName,
            UnpublishedPagesConfiguration.ConfigurationName,
            CodeScanConfiguration.ConfigurationName,
            UnusedPropertiesConfiguration.ConfigurationName
        };

        private static readonly HashSet<string> _knownSettingNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            _mediaExtraSources,
            _pagesExtraSources,
            _skipDocumentTypes,
            _keepPagesWithValueIn,
            _assemblies,
            _skipTabs,
            _skipTypes,
            _skipProperties
        };

        private static readonly HashSet<string> _knownExtraSourceFields = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            nameof(ExtraSourceConfiguration.Table),
            nameof(ExtraSourceConfiguration.Column),
            nameof(ExtraSourceConfiguration.Format)
        };

        private readonly IConfiguration _configuration;
        private readonly UnusedMediaConfiguration _mediaConfiguration;
        private readonly UnpublishedPagesConfiguration _pagesConfiguration;
        private readonly CodeScanConfiguration _codeScanConfiguration;
        private readonly IOptionsMonitor<UnusedPropertiesConfiguration> _unusedPropertiesConfiguration;
        private readonly IOptionsMonitor<ContentSettings> _contentSettings;
        private readonly IExtraSourceReader _extraSourceReader;
        private readonly ICodeLiteralReader _codeLiteralReader;
        private readonly IScopeProvider _scopeProvider;

        public CleanupSettingsService(
            IConfiguration configuration,
            IOptions<UnusedMediaConfiguration> mediaConfiguration,
            IOptions<UnpublishedPagesConfiguration> pagesConfiguration,
            IOptions<CodeScanConfiguration> codeScanConfiguration,
            IOptionsMonitor<UnusedPropertiesConfiguration> unusedPropertiesConfiguration,
            IOptionsMonitor<ContentSettings> contentSettings,
            IExtraSourceReader extraSourceReader,
            ICodeLiteralReader codeLiteralReader,
            IScopeProvider scopeProvider)
        {
            _configuration = configuration;
            _mediaConfiguration = mediaConfiguration.Value;
            _pagesConfiguration = pagesConfiguration.Value;
            _codeScanConfiguration = codeScanConfiguration.Value;
            _unusedPropertiesConfiguration = unusedPropertiesConfiguration;
            _contentSettings = contentSettings;
            _extraSourceReader = extraSourceReader;
            _codeLiteralReader = codeLiteralReader;
            _scopeProvider = scopeProvider;
        }

        public CleanupSettingsResponseModel GetSettings()
        {
            UnusedPropertiesConfiguration unusedPropertiesConfiguration = _unusedPropertiesConfiguration.CurrentValue;

            PropertySchema schema;
            CleanupSettingResponseModel mediaExtraSources;
            CleanupSettingResponseModel pagesExtraSources;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                schema = PropertySchema.Read(scope);
                mediaExtraSources = GetExtraSources(scope, _mediaExtraSources, _mediaConfiguration.ExtraSources);
                pagesExtraSources = GetExtraSources(scope, _pagesExtraSources, _pagesConfiguration.ExtraSources);
            }

            HashSet<string> documentTypeAliases = GetDocumentTypeAliases(schema);
            HashSet<string> pagePropertyAliases = GetPagePropertyAliases(schema);
            HashSet<string> assemblyNames = GetAssemblyNames();
            HashSet<string> tabNames = GetTabNames(schema);
            HashSet<string> typeAliases = GetTypeAliases(schema);
            HashSet<string> propertyNames = GetPropertyNames(schema);

            var settings = new CleanupSettingsResponseModel
            {
                Settings = new List<CleanupSettingResponseModel>
                {
                    mediaExtraSources,
                    pagesExtraSources,
                    GetList(_skipDocumentTypes, _pagesConfiguration.SkipDocumentTypes, documentTypeAliases, CleanupSettingProblem.DocumentTypeNotFound),
                    GetList(_keepPagesWithValueIn, _pagesConfiguration.KeepPagesWithValueIn, pagePropertyAliases, CleanupSettingProblem.PagePropertyNotFound),
                    GetList(_assemblies, _codeScanConfiguration.Assemblies, assemblyNames, CleanupSettingProblem.AssemblyNotFound),
                    GetList(_skipTabs, unusedPropertiesConfiguration.SkipTabs, tabNames, CleanupSettingProblem.TabNotFound),
                    GetList(_skipTypes, unusedPropertiesConfiguration.SkipTypes, typeAliases, CleanupSettingProblem.TypeNotFound),
                    GetList(_skipProperties, unusedPropertiesConfiguration.SkipProperties, propertyNames, CleanupSettingProblem.PropertyNotFound)
                },
                UnknownNames = GetUnknownNames(),
                DisableDeleteWhenReferenced = _contentSettings.CurrentValue.DisableDeleteWhenReferenced
            };

            return settings;
        }

        private CleanupSettingResponseModel GetExtraSources(IScope scope, string name, List<ExtraSourceConfiguration> extraSources)
        {
            var setting = new CleanupSettingResponseModel
            {
                Name = GetShortName(name),
                HasWrongForm = HasWrongForm(name)
            };

            List<CleanupSettingProblem?> problems = _extraSourceReader.FindProblems(scope, extraSources);
            for (int i = 0; i < extraSources.Count; i++)
            {
                ExtraSourceConfiguration extraSource = extraSources[i];
                string format = string.IsNullOrEmpty(extraSource.Format) ? nameof(ExtraSourceFormat.Text) : extraSource.Format;

                var value = new CleanupSettingValueResponseModel
                {
                    Text = $"{extraSource.Table}.{extraSource.Column} ({format})",
                    Problem = problems[i]
                };

                setting.Values.Add(value);
            }

            return setting;
        }

        private CleanupSettingResponseModel GetList(string name, List<string> configuredValues, HashSet<string> knownValues, CleanupSettingProblem problem)
        {
            var setting = new CleanupSettingResponseModel
            {
                Name = GetShortName(name),
                HasWrongForm = HasWrongForm(name)
            };

            foreach (string configuredValue in configuredValues)
            {
                if (string.IsNullOrWhiteSpace(configuredValue))
                {
                    continue;
                }

                string text = configuredValue.Trim();
                bool isKnown = knownValues.Contains(text);

                var value = new CleanupSettingValueResponseModel
                {
                    Text = text,
                    Problem = isKnown ? null : problem
                };

                setting.Values.Add(value);
            }

            return setting;
        }

        private bool HasWrongForm(string name)
        {
            IConfigurationSection section = _configuration.GetSection(name);
            bool isText = string.IsNullOrWhiteSpace(section.Value) == false;
            if (isText)
            {
                return true;
            }

            bool holdsExtraSources = _extraSourcesNames.Contains(name);
            foreach (IConfigurationSection entry in section.GetChildren())
            {
                bool isTextEntry = string.IsNullOrWhiteSpace(entry.Value) == false;
                bool isObjectEntry = entry.GetChildren().Any();
                bool hasWrongForm = holdsExtraSources ? isTextEntry : isObjectEntry;
                if (hasWrongForm)
                {
                    return true;
                }
            }

            return false;
        }

        private List<string> GetUnknownNames()
        {
            var unknownNames = new List<string>();
            foreach (IConfigurationSection section in _configuration.GetSection(_rootName).GetChildren())
            {
                if (_knownSectionNames.Contains(section.Path) == false)
                {
                    unknownNames.Add(GetShortName(section.Path));
                    continue;
                }

                foreach (IConfigurationSection setting in section.GetChildren())
                {
                    if (_knownSettingNames.Contains(setting.Path) == false)
                    {
                        unknownNames.Add(GetShortName(setting.Path));
                        continue;
                    }

                    if (_extraSourcesNames.Contains(setting.Path))
                    {
                        unknownNames.AddRange(GetUnknownExtraSourceFields(setting));
                    }
                }
            }

            return unknownNames;
        }

        private static List<string> GetUnknownExtraSourceFields(IConfigurationSection extraSources)
        {
            List<string> unknownFields = extraSources.GetChildren()
                .SelectMany(x => x.GetChildren())
                .Where(x => _knownExtraSourceFields.Contains(x.Key) == false)
                .Select(x => GetShortName(x.Path))
                .ToList();

            return unknownFields;
        }

        private static string GetShortName(string name)
        {
            return name.Substring(_rootName.Length + 1);
        }

        private HashSet<string> GetAssemblyNames()
        {
            if (_codeScanConfiguration.Assemblies.Count == 0)
            {
                return new HashSet<string>();
            }

            var assemblyNames = new HashSet<string>(_codeLiteralReader.GetAssemblyNames(), StringComparer.OrdinalIgnoreCase);

            return assemblyNames;
        }

        private static HashSet<string> GetDocumentTypeAliases(PropertySchema schema)
        {
            HashSet<string> aliases = schema.ContentTypes.Values
                .Where(x => schema.GetKind(x) == UnusedPropertyKind.Document)
                .Select(x => x.Alias)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            return aliases;
        }

        private static HashSet<string> GetPagePropertyAliases(PropertySchema schema)
        {
            HashSet<string> aliases = schema.ContentTypes.Values
                .Where(x => schema.GetKind(x) == UnusedPropertyKind.Document)
                .SelectMany(x => schema.GetCompositionPropertyTypes(x.Id).Keys)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            return aliases;
        }

        private static HashSet<string> GetTabNames(PropertySchema schema)
        {
            var names = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (PropertyGroupRowModel group in schema.Groups.Values)
            {
                if (group.Name != null)
                {
                    names.Add(group.Name.Trim());
                }

                if (group.Alias != null)
                {
                    names.Add(group.Alias);
                }
            }

            return names;
        }

        private static HashSet<string> GetTypeAliases(PropertySchema schema)
        {
            HashSet<string> aliases = schema.ContentTypes.Values
                .Where(x => schema.GetKind(x) != null)
                .Select(x => x.Alias)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            return aliases;
        }

        private static HashSet<string> GetPropertyNames(PropertySchema schema)
        {
            var names = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (PropertyTypeRowModel propertyType in schema.PropertyTypes)
            {
                names.Add(propertyType.Alias);

                ContentTypeRowModel? contentType = schema.ContentTypes.GetValueOrDefault(propertyType.ContentTypeId);
                if (contentType != null)
                {
                    names.Add(contentType.Alias + "." + propertyType.Alias);
                }
            }

            return names;
        }
    }
}
