using System.Globalization;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using NPoco;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Actions;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.Authorization;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public interface IUnusedPropertiesService
    {
        UnusedPropertiesPageResponseModel GetPage(UnusedPropertiesFilterModel filter, UnusedPropertiesOrderBy orderBy, bool orderDescending, int skip, int take);

        UnusedPropertiesFilterOptionsResponseModel GetFilterOptions(UnusedPropertiesFilterModel filter);

        AnalysisTotalsModel GetTotals(UnusedPropertiesFilterModel filter);

        UnusedPropertyUsesResponseModel GetUses(IEnumerable<Guid> ids, CancellationToken cancellationToken);

        List<UnusedPropertyKind> GetForbiddenKinds();

        Task<List<DeleteUnusedPropertyResultModel>> Delete(IEnumerable<Guid> ids, Guid userKey);
    }

    public class UnusedPropertiesService : IUnusedPropertiesService
    {
        private const string _umbracoEditorUiPrefix = "Umb.";
        private const string _defaultCulture = "en-US";
        private const int _maxComposingTypeNames = 10;

        private static readonly TimeSpan _changedSinceMargin = TimeSpan.FromHours(1);

        private readonly IScopeProvider _scopeProvider;
        private readonly IUnusedPropertiesAnalysisService _unusedPropertiesAnalysisService;
        private readonly IUnusedPropertyUseFinder _unusedPropertyUseFinder;
        private readonly IPropertyValueReader _propertyValueReader;
        private readonly IContentTypeService _contentTypeService;
        private readonly IMediaTypeService _mediaTypeService;
        private readonly IMemberTypeService _memberTypeService;
        private readonly ILocalizedTextService _localizedTextService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
        private readonly IOptionsMonitor<UnusedPropertiesConfiguration> _configuration;
        private readonly IActionLogger _actionLogger;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly IEnvironmentPermissionCheck _environmentPermissionCheck;
        private readonly ILogger<UnusedPropertiesService> _logger;

        public UnusedPropertiesService(
            IScopeProvider scopeProvider,
            IUnusedPropertiesAnalysisService unusedPropertiesAnalysisService,
            IUnusedPropertyUseFinder unusedPropertyUseFinder,
            IPropertyValueReader propertyValueReader,
            IContentTypeService contentTypeService,
            IMediaTypeService mediaTypeService,
            IMemberTypeService memberTypeService,
            ILocalizedTextService localizedTextService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
            IOptionsMonitor<UnusedPropertiesConfiguration> configuration,
            IActionLogger actionLogger,
            IAnalysisHistoryService analysisHistoryService,
            IEnvironmentPermissionCheck environmentPermissionCheck,
            ILogger<UnusedPropertiesService> logger)
        {
            _scopeProvider = scopeProvider;
            _unusedPropertiesAnalysisService = unusedPropertiesAnalysisService;
            _unusedPropertyUseFinder = unusedPropertyUseFinder;
            _propertyValueReader = propertyValueReader;
            _contentTypeService = contentTypeService;
            _mediaTypeService = mediaTypeService;
            _memberTypeService = memberTypeService;
            _localizedTextService = localizedTextService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
            _configuration = configuration;
            _actionLogger = actionLogger;
            _analysisHistoryService = analysisHistoryService;
            _environmentPermissionCheck = environmentPermissionCheck;
            _logger = logger;
        }

        public UnusedPropertiesPageResponseModel GetPage(UnusedPropertiesFilterModel filter, UnusedPropertiesOrderBy orderBy, bool orderDescending, int skip, int take)
        {
            var page = new UnusedPropertiesPageResponseModel();

            LastAnalysisModel? lastAnalysis = _unusedPropertiesAnalysisService.GetLastAnalysis();
            if (lastAnalysis == null)
            {
                return page;
            }

            List<UnusedPropertyCandidateModel> candidates = GetCandidates();

            List<UnusedPropertyCandidateModel> filteredCandidates = candidates
                .Where(x => MatchesFilter(x, filter))
                .ToList();

            List<UnusedPropertyCandidateModel> sortedCandidates = Sort(filteredCandidates, orderBy, orderDescending);

            List<UnusedPropertyCandidateModel> pageCandidates = sortedCandidates
                .Skip(skip)
                .Take(take)
                .ToList();

            foreach (UnusedPropertyCandidateModel candidate in pageCandidates)
            {
                UnusedPropertyResponseModel item = BuildItem(candidate);
                page.Items.Add(item);
            }

            page.Total = filteredCandidates.Count;

            return page;
        }

        public UnusedPropertiesFilterOptionsResponseModel GetFilterOptions(UnusedPropertiesFilterModel filter)
        {
            var options = new UnusedPropertiesFilterOptionsResponseModel();

            LastAnalysisModel? lastAnalysis = _unusedPropertiesAnalysisService.GetLastAnalysis();
            if (lastAnalysis == null)
            {
                return options;
            }

            List<UnusedPropertyCandidateModel> candidates = GetCandidates();

            var kindCounts = new Dictionary<UnusedPropertyKind, int>();
            var types = new Dictionary<Guid, UnusedPropertyTypeOptionResponseModel>();
            var editorCounts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            int withValuesCount = 0;
            int withoutValuesCount = 0;
            foreach (UnusedPropertyCandidateModel candidate in candidates)
            {
                var type = new UnusedPropertyTypeOptionResponseModel
                {
                    Id = candidate.ContentType.Key,
                    Name = candidate.TypeName,
                    Alias = candidate.ContentType.Alias
                };

                bool isShown = IsShown(candidate, filter);
                bool matchesValues = MatchesValues(candidate, filter);
                bool isKind = IsKind(candidate, filter);
                bool isType = IsType(candidate, filter);
                bool isEditor = IsEditor(candidate, filter);

                kindCounts.TryAdd(candidate.Kind, 0);
                if (isShown && matchesValues && isType && isEditor)
                {
                    kindCounts[candidate.Kind]++;
                }

                types.TryAdd(type.Id, type);
                if (isShown && matchesValues && isKind && isEditor)
                {
                    types[type.Id].Count++;
                }

                if (isShown && isKind && isType && isEditor)
                {
                    if (candidate.HasValues)
                    {
                        withValuesCount++;
                    }
                    else
                    {
                        withoutValuesCount++;
                    }
                }

                if (candidate.DataType == null)
                {
                    continue;
                }

                editorCounts.TryAdd(candidate.DataType.EditorAlias, 0);
                if (isShown && matchesValues && isKind && isType)
                {
                    editorCounts[candidate.DataType.EditorAlias]++;
                }
            }

            options.Kinds = kindCounts
                .Select(x => new UnusedPropertyKindOptionResponseModel { Kind = x.Key, Count = x.Value })
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Kind)
                .ToList();

            options.Types = types.Values
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ThenBy(x => x.Alias, StringComparer.OrdinalIgnoreCase)
                .ToList();

            options.Editors = editorCounts
                .Select(x => new UnusedPropertyEditorOptionResponseModel { Alias = x.Key, Count = x.Value })
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Alias, StringComparer.OrdinalIgnoreCase)
                .ToList();

            options.HasValues.Add(new UnusedPropertyHasValuesOptionResponseModel { HasValues = true, Count = withValuesCount });
            options.HasValues.Add(new UnusedPropertyHasValuesOptionResponseModel { HasValues = false, Count = withoutValuesCount });

            return options;
        }

        public AnalysisTotalsModel GetTotals(UnusedPropertiesFilterModel filter)
        {
            List<UnusedPropertyCandidateModel> candidates = GetCandidates();
            var totals = new AnalysisTotalsModel
            {
                ItemCount = candidates.Count(x => MatchesFilter(x, filter))
            };

            return totals;
        }

        public UnusedPropertyUsesResponseModel GetUses(IEnumerable<Guid> ids, CancellationToken cancellationToken)
        {
            var response = new UnusedPropertyUsesResponseModel();

            var keys = new HashSet<Guid>(ids);
            if (keys.Count == 0)
            {
                return response;
            }

            LastAnalysisModel? lastAnalysis = _unusedPropertiesAnalysisService.GetLastAnalysis();
            DateTime? changedSinceUtc = null;
            if (lastAnalysis != null)
            {
                changedSinceUtc = lastAnalysis.StartedUtc - _changedSinceMargin;
                response.ChangedSince = new DateTimeOffset(DateTime.SpecifyKind(changedSinceUtc.Value, DateTimeKind.Utc));
            }

            PropertySchema schema;
            UnusedPropertyLabels labels;
            Dictionary<Guid, PropertyValueCountTableModel> counts;
            Dictionary<int, DirectValueCountRowModel> directCounts;
            Dictionary<int, int> typeItemCounts;
            BlockValueCounter? changedBlockCounter = null;
            List<PropertyTypeRowModel> propertyTypes;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                schema = PropertySchema.Read(scope);
                labels = UnusedPropertyLabels.Read(scope, GetUserCulture(), _localizedTextService);
                counts = ReadCounts(scope);
                typeItemCounts = ReadTypeItemCounts(scope);

                propertyTypes = schema.PropertyTypes
                    .Where(x => keys.Contains(x.Key))
                    .ToList();

                List<int> propertyTypeIds = propertyTypes
                    .Select(x => x.Id)
                    .ToList();

                directCounts = _propertyValueReader.CountDirectValues(scope, schema, propertyTypeIds);

                HashSet<int> elementTypeIds = schema.GetElementTypeIds();
                bool canBeInBlocks = propertyTypes.Any(x => elementTypeIds.Contains(x.ContentTypeId));
                if (changedSinceUtc != null && canBeInBlocks)
                {
                    changedBlockCounter = _propertyValueReader.CountBlockValues(scope, schema, changedSinceUtc, cancellationToken);
                }
            }

            UnusedPropertyUses uses = _unusedPropertyUseFinder.GetUses(schema);
            var skipRules = new UnusedPropertySkipRules(_configuration.CurrentValue);
            var types = new Dictionary<int, UnusedPropertyUsesTypeResponseModel>();

            foreach (PropertyTypeRowModel propertyType in propertyTypes)
            {
                ContentTypeRowModel? contentType = schema.ContentTypes.GetValueOrDefault(propertyType.ContentTypeId);
                UnusedPropertyKind? kind = contentType == null ? null : schema.GetKind(contentType);
                if (contentType == null || kind == null)
                {
                    continue;
                }

                PropertyValueCountTableModel? count = counts.GetValueOrDefault(propertyType.Key);
                DirectValueCountRowModel? directCount = directCounts.GetValueOrDefault(propertyType.Id);
                BlockValueCountModel? changedBlockCount = changedBlockCounter?.Counts.GetValueOrDefault(propertyType.Id);
                string typeName = labels.GetText(contentType.Name) ?? contentType.Alias;

                List<ContentTypeRowModel> composingTypes = schema.GetComposingTypes(contentType.Id);
                List<string> composingTypeNames = composingTypes
                    .Select(x => labels.GetText(x.Name) ?? x.Alias)
                    .OrderBy(x => x, StringComparer.OrdinalIgnoreCase)
                    .Take(_maxComposingTypeNames)
                    .ToList();

                var item = new UnusedPropertyUsesItemResponseModel
                {
                    Id = propertyType.Key,
                    Alias = propertyType.Alias,
                    Name = labels.GetText(propertyType.Name) ?? propertyType.Alias,
                    TypeId = contentType.Key,
                    TypeName = typeName,
                    IsInUse = uses.IsUsed(propertyType),
                    IsSkipped = skipRules.IsSkipped(propertyType, contentType, schema),
                    IsForbidden = IsForbidden(kind.Value),
                    HasCustomEditor = HasCustomEditor(schema.DataTypes.GetValueOrDefault(propertyType.DataTypeId)),
                    DirectItems = directCount?.Items ?? 0,
                    AnalysisBlockItems = count?.BlockItems ?? 0,
                    ChangedBlockItems = changedBlockCount?.NodeIds.Count ?? 0,
                    TotalComposingTypes = composingTypes.Count,
                    ComposingTypes = composingTypeNames
                };

                item.HasValues = item.DirectItems > 0 || item.AnalysisBlockItems > 0 || item.ChangedBlockItems > 0;

                response.Items.Add(item);

                if (types.ContainsKey(contentType.Id) == false)
                {
                    int typeItems = typeItemCounts.GetValueOrDefault(contentType.Id);
                    foreach (ContentTypeRowModel composingType in composingTypes)
                    {
                        typeItems += typeItemCounts.GetValueOrDefault(composingType.Id);
                    }

                    var type = new UnusedPropertyUsesTypeResponseModel
                    {
                        Id = contentType.Key,
                        Items = typeItems
                    };

                    types[contentType.Id] = type;
                }
            }

            response.Types = types.Values.ToList();

            return response;
        }

        public List<UnusedPropertyKind> GetForbiddenKinds()
        {
            List<UnusedPropertyKind> forbiddenKinds = Enum.GetValues<UnusedPropertyKind>()
                .Where(IsForbidden)
                .ToList();

            return forbiddenKinds;
        }

        public async Task<List<DeleteUnusedPropertyResultModel>> Delete(IEnumerable<Guid> ids, Guid userKey)
        {
            List<Guid> distinctIds = ids
                .Distinct()
                .ToList();

            PropertySchema schema;
            UnusedPropertyLabels labels;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                schema = PropertySchema.Read(scope);
                labels = UnusedPropertyLabels.Read(scope, GetUserCulture(), _localizedTextService);
            }

            UnusedPropertyUses uses = _unusedPropertyUseFinder.GetUses(schema);
            var skipRules = new UnusedPropertySkipRules(_configuration.CurrentValue);

            Dictionary<Guid, PropertyTypeRowModel> propertyTypesByKey = schema.PropertyTypes.ToDictionary(x => x.Key);

            var resultsById = new Dictionary<Guid, DeleteUnusedPropertyResultModel>();
            var removalsByTypeId = new Dictionary<int, List<PropertyTypeRowModel>>();
            foreach (Guid id in distinctIds)
            {
                var result = new DeleteUnusedPropertyResultModel { Id = id };
                resultsById[id] = result;

                PropertyTypeRowModel? propertyType = propertyTypesByKey.GetValueOrDefault(id);
                ContentTypeRowModel? contentType = propertyType == null ? null : schema.ContentTypes.GetValueOrDefault(propertyType.ContentTypeId);
                UnusedPropertyKind? kind = contentType == null ? null : schema.GetKind(contentType);
                if (propertyType == null || contentType == null || kind == null)
                {
                    result.Status = DeleteUnusedPropertyStatus.NotFound;
                    continue;
                }

                result.Alias = propertyType.Alias;
                result.TypeName = labels.GetText(contentType.Name) ?? contentType.Alias;

                if (uses.IsUsed(propertyType))
                {
                    result.Status = DeleteUnusedPropertyStatus.InUse;
                    continue;
                }

                if (skipRules.IsSkipped(propertyType, contentType, schema))
                {
                    result.Status = DeleteUnusedPropertyStatus.Skipped;
                    continue;
                }

                if (IsForbidden(kind.Value))
                {
                    result.Status = DeleteUnusedPropertyStatus.Forbidden;
                    continue;
                }

                if (removalsByTypeId.TryGetValue(contentType.Id, out List<PropertyTypeRowModel>? typeRemovals) == false)
                {
                    typeRemovals = new List<PropertyTypeRowModel>();
                    removalsByTypeId[contentType.Id] = typeRemovals;
                }

                typeRemovals.Add(propertyType);
            }

            foreach (KeyValuePair<int, List<PropertyTypeRowModel>> removal in removalsByTypeId)
            {
                ContentTypeRowModel contentType = schema.ContentTypes[removal.Key];
                UnusedPropertyKind kind = schema.GetKind(contentType)!.Value;

                var typeResults = new List<DeleteUnusedPropertyResultModel>();
                foreach (PropertyTypeRowModel propertyType in removal.Value)
                {
                    typeResults.Add(resultsById[propertyType.Key]);
                }

                try
                {
                    await RemovePropertyTypes(contentType, kind, removal.Value, typeResults, userKey);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Could not remove properties from the type {alias}", contentType.Alias);

                    foreach (DeleteUnusedPropertyResultModel result in typeResults)
                    {
                        result.Status = DeleteUnusedPropertyStatus.Failed;
                    }
                }
            }

            var results = new List<DeleteUnusedPropertyResultModel>();
            foreach (Guid id in distinctIds)
            {
                results.Add(resultsById[id]);
            }

            int removedCount = results.Count(x => x.Status == DeleteUnusedPropertyStatus.Removed);
            _actionLogger.LogResult("Unused properties", ActionLogger.Deleted, removedCount, results.Count);
            _analysisHistoryService.AddRemovedItems(UnusedPropertiesAnalysisService.AnalysisName, removedCount);

            return results;
        }

        private async Task RemovePropertyTypes(
            ContentTypeRowModel contentType,
            UnusedPropertyKind kind,
            List<PropertyTypeRowModel> propertyTypes,
            List<DeleteUnusedPropertyResultModel> results,
            Guid userKey)
        {
            IContentTypeComposition? type = GetType(contentType.Key, kind);
            if (type == null)
            {
                foreach (DeleteUnusedPropertyResultModel result in results)
                {
                    result.Status = DeleteUnusedPropertyStatus.NotFound;
                }

                return;
            }

            var removedResults = new List<DeleteUnusedPropertyResultModel>();
            foreach (PropertyTypeRowModel propertyType in propertyTypes)
            {
                DeleteUnusedPropertyResultModel result = results.First(x => x.Id == propertyType.Key);
                bool exists = type.PropertyTypes.Any(x => x.Key == propertyType.Key);
                if (exists == false)
                {
                    result.Status = DeleteUnusedPropertyStatus.NotFound;
                    continue;
                }

                type.RemovePropertyType(propertyType.Alias);
                removedResults.Add(result);
            }

            if (removedResults.Count == 0)
            {
                return;
            }

            Attempt<ContentTypeOperationStatus> attempt = await UpdateType(type, kind, userKey);
            DeleteUnusedPropertyStatus status = attempt.Success ? DeleteUnusedPropertyStatus.Removed : DeleteUnusedPropertyStatus.Failed;
            string? message = attempt.Success ? null : attempt.Result.ToString();

            if (attempt.Success == false)
            {
                string aliases = string.Join(", ", removedResults.Select(x => x.Alias));
                _logger.LogWarning("Umbraco did not remove the properties {aliases} from the type {type}: {reason}", aliases, contentType.Alias, attempt.Result);
            }

            foreach (DeleteUnusedPropertyResultModel result in removedResults)
            {
                result.Status = status;
                result.Message = message;
            }
        }

        // Without a property a type is saved again, so for Umbraco it is an update of the type
        private bool IsForbidden(UnusedPropertyKind kind)
        {
            string permission = kind switch
            {
                UnusedPropertyKind.Media => EnvironmentPermissionCheck.UpdateMediaType,
                UnusedPropertyKind.Member => EnvironmentPermissionCheck.UpdateMemberType,
                _ => EnvironmentPermissionCheck.UpdateDocumentType
            };

            return _environmentPermissionCheck.IsDenied(permission);
        }

        private IContentTypeComposition? GetType(Guid key, UnusedPropertyKind kind)
        {
            switch (kind)
            {
                case UnusedPropertyKind.Media:
                    return _mediaTypeService.Get(key);
                case UnusedPropertyKind.Member:
                    return _memberTypeService.Get(key);
                default:
                    return _contentTypeService.Get(key);
            }
        }

        private async Task<Attempt<ContentTypeOperationStatus>> UpdateType(IContentTypeComposition type, UnusedPropertyKind kind, Guid userKey)
        {
            switch (kind)
            {
                case UnusedPropertyKind.Media:
                    return await _mediaTypeService.UpdateAsync((IMediaType)type, userKey);
                case UnusedPropertyKind.Member:
                    return await _memberTypeService.UpdateAsync((IMemberType)type, userKey);
                default:
                    return await _contentTypeService.UpdateAsync((IContentType)type, userKey);
            }
        }

        private CultureInfo GetUserCulture()
        {
            string? language = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser?.Language;
            if (string.IsNullOrWhiteSpace(language))
            {
                return CultureInfo.GetCultureInfo(_defaultCulture);
            }

            try
            {
                CultureInfo culture = CultureInfo.GetCultureInfo(language);

                return culture;
            }
            catch (CultureNotFoundException)
            {
                return CultureInfo.GetCultureInfo(_defaultCulture);
            }
        }

        private List<UnusedPropertyCandidateModel> GetCandidates()
        {
            PropertySchema schema;
            UnusedPropertyLabels labels;
            Dictionary<Guid, PropertyValueCountTableModel> counts;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                schema = PropertySchema.Read(scope);
                labels = UnusedPropertyLabels.Read(scope, GetUserCulture(), _localizedTextService);
                counts = ReadCounts(scope);
            }

            UnusedPropertyUses uses = _unusedPropertyUseFinder.GetUses(schema);
            var skipRules = new UnusedPropertySkipRules(_configuration.CurrentValue);
            var composingTypeCounts = new Dictionary<int, int>();

            var candidates = new List<UnusedPropertyCandidateModel>();
            foreach (PropertyTypeRowModel propertyType in schema.PropertyTypes)
            {
                PropertyValueCountTableModel? count = counts.GetValueOrDefault(propertyType.Key);
                if (count == null)
                {
                    continue;
                }

                ContentTypeRowModel? contentType = schema.ContentTypes.GetValueOrDefault(propertyType.ContentTypeId);
                UnusedPropertyKind? kind = contentType == null ? null : schema.GetKind(contentType);
                if (contentType == null || kind == null)
                {
                    continue;
                }

                if (uses.IsUsed(propertyType) || skipRules.IsSkipped(propertyType, contentType, schema))
                {
                    continue;
                }

                if (composingTypeCounts.TryGetValue(contentType.Id, out int composingTypes) == false)
                {
                    composingTypes = schema.GetComposingTypes(contentType.Id).Count;
                    composingTypeCounts[contentType.Id] = composingTypes;
                }

                DataTypeRowModel? dataType = schema.DataTypes.GetValueOrDefault(propertyType.DataTypeId);

                PropertyGroupRowModel? group = schema.GetGroup(propertyType);
                PropertyGroupRowModel? tab = group == null ? null : schema.GetTab(group);
                bool hasOwnTab = group != null && tab != null && tab.Id != group.Id;
                string? tabName = hasOwnTab ? labels.GetText(tab!.Name) : null;
                string? groupName = labels.GetText(group?.Name);
                string? tabGroup = hasOwnTab ? $"{tabName} / {groupName}" : groupName;

                var candidate = new UnusedPropertyCandidateModel
                {
                    PropertyType = propertyType,
                    ContentType = contentType,
                    Kind = kind.Value,
                    DataType = dataType,
                    Name = labels.GetText(propertyType.Name) ?? propertyType.Alias,
                    TypeName = labels.GetText(contentType.Name) ?? contentType.Alias,
                    TabName = tabName,
                    GroupName = groupName,
                    TabGroup = tabGroup,
                    ComposingTypes = composingTypes,
                    Count = count,
                    HasValues = count.DirectItems > 0 || count.BlockItems > 0,
                    HasCustomEditor = HasCustomEditor(dataType)
                };

                candidates.Add(candidate);
            }

            return candidates;
        }

        private static Dictionary<Guid, PropertyValueCountTableModel> ReadCounts(IScope scope)
        {
            string table = scope.SqlContext.SqlSyntax.GetQuotedTableName(PropertyValueCountTableModel.TableName);

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("*")
                .From(table);

            List<PropertyValueCountTableModel> rows = scope.Database.Fetch<PropertyValueCountTableModel>(sql);

            var counts = new Dictionary<Guid, PropertyValueCountTableModel>();
            foreach (PropertyValueCountTableModel row in rows)
            {
                counts[row.PropertyTypeKey] = row;
            }

            return counts;
        }

        private static Dictionary<int, int> ReadTypeItemCounts(IScope scope)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("c.contentTypeId AS ContentTypeId, COUNT(*) AS Items")
                .From("umbracoContent c")
                .GroupBy("c.contentTypeId");

            List<ContentTypeItemCountRowModel> rows = scope.Database.Fetch<ContentTypeItemCountRowModel>(sql);

            var counts = new Dictionary<int, int>();
            foreach (ContentTypeItemCountRowModel row in rows)
            {
                counts[row.ContentTypeId] = row.Items;
            }

            return counts;
        }

        private static bool HasCustomEditor(DataTypeRowModel? dataType)
        {
            bool hasCustomEditor = dataType != null
                && string.IsNullOrWhiteSpace(dataType.EditorUiAlias) == false
                && dataType.EditorUiAlias.StartsWith(_umbracoEditorUiPrefix, StringComparison.Ordinal) == false;

            return hasCustomEditor;
        }

        private static bool MatchesFilter(UnusedPropertyCandidateModel candidate, UnusedPropertiesFilterModel filter)
        {
            bool matchesFilter = IsKind(candidate, filter)
                && IsType(candidate, filter)
                && IsEditor(candidate, filter)
                && MatchesValues(candidate, filter)
                && IsShown(candidate, filter);

            return matchesFilter;
        }

        private static bool IsKind(UnusedPropertyCandidateModel candidate, UnusedPropertiesFilterModel filter)
        {
            bool isKind = filter.Kind == null || candidate.Kind == filter.Kind.Value;

            return isKind;
        }

        private static bool IsType(UnusedPropertyCandidateModel candidate, UnusedPropertiesFilterModel filter)
        {
            bool isType = filter.TypeId == null || candidate.ContentType.Key == filter.TypeId.Value;

            return isType;
        }

        private static bool IsEditor(UnusedPropertyCandidateModel candidate, UnusedPropertiesFilterModel filter)
        {
            bool isEditor = string.IsNullOrEmpty(filter.EditorAlias)
                || string.Equals(candidate.DataType?.EditorAlias, filter.EditorAlias, StringComparison.OrdinalIgnoreCase);

            return isEditor;
        }

        private static bool MatchesValues(UnusedPropertyCandidateModel candidate, UnusedPropertiesFilterModel filter)
        {
            bool matchesValues = filter.HasValues == null || candidate.HasValues == filter.HasValues.Value;

            return matchesValues;
        }

        private static bool IsShown(UnusedPropertyCandidateModel candidate, UnusedPropertiesFilterModel filter)
        {
            bool isHiddenByEditor = filter.HideCustomEditor && candidate.HasCustomEditor;

            return isHiddenByEditor == false;
        }

        private static List<UnusedPropertyCandidateModel> Sort(List<UnusedPropertyCandidateModel> candidates, UnusedPropertiesOrderBy orderBy, bool orderDescending)
        {
            IOrderedEnumerable<UnusedPropertyCandidateModel> sortedCandidates;
            switch (orderBy)
            {
                case UnusedPropertiesOrderBy.Type:
                    sortedCandidates = OrderBy(candidates, x => x.TypeName, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedPropertiesOrderBy.Kind:
                    sortedCandidates = OrderBy(candidates, x => (int)x.Kind, Comparer<int>.Default, orderDescending);
                    break;
                case UnusedPropertiesOrderBy.TabGroup:
                    sortedCandidates = OrderBy(candidates, x => x.TabGroup ?? string.Empty, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedPropertiesOrderBy.DataType:
                    sortedCandidates = OrderBy(candidates, x => x.DataType?.Name ?? string.Empty, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedPropertiesOrderBy.Items:
                    sortedCandidates = OrderBy(candidates, x => x.Count.DirectItems + x.Count.BlockItems, Comparer<int>.Default, orderDescending);
                    break;
                case UnusedPropertiesOrderBy.LastValue:
                    sortedCandidates = OrderBy(candidates, x => x.Count.LastValueDate, Comparer<DateTime?>.Default, orderDescending);
                    break;
                default:
                    sortedCandidates = OrderBy(candidates, x => x.Name, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
            }

            if (orderDescending)
            {
                sortedCandidates = sortedCandidates
                    .ThenByDescending(x => x.Name, StringComparer.OrdinalIgnoreCase)
                    .ThenByDescending(x => x.PropertyType.Alias, StringComparer.OrdinalIgnoreCase)
                    .ThenByDescending(x => x.PropertyType.Key);
            }
            else
            {
                sortedCandidates = sortedCandidates
                    .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                    .ThenBy(x => x.PropertyType.Alias, StringComparer.OrdinalIgnoreCase)
                    .ThenBy(x => x.PropertyType.Key);
            }

            List<UnusedPropertyCandidateModel> result = sortedCandidates.ToList();

            return result;
        }

        private static IOrderedEnumerable<UnusedPropertyCandidateModel> OrderBy<TKey>(
            IEnumerable<UnusedPropertyCandidateModel> candidates,
            Func<UnusedPropertyCandidateModel, TKey> keySelector,
            IComparer<TKey> comparer,
            bool orderDescending)
        {
            if (orderDescending)
            {
                return candidates.OrderByDescending(keySelector, comparer);
            }

            return candidates.OrderBy(keySelector, comparer);
        }

        private static UnusedPropertyResponseModel BuildItem(UnusedPropertyCandidateModel candidate)
        {
            PropertyTypeRowModel propertyType = candidate.PropertyType;
            ContentTypeRowModel contentType = candidate.ContentType;

            var item = new UnusedPropertyResponseModel
            {
                Id = propertyType.Key,
                Alias = propertyType.Alias,
                Name = candidate.Name,
                TypeId = contentType.Key,
                TypeAlias = contentType.Alias,
                TypeName = candidate.TypeName,
                TypeIcon = contentType.Icon,
                Kind = candidate.Kind,
                ComposingTypes = candidate.ComposingTypes,
                TabName = candidate.TabName,
                GroupName = candidate.GroupName,
                DataTypeName = candidate.DataType?.Name ?? string.Empty,
                EditorAlias = candidate.DataType?.EditorAlias ?? string.Empty,
                DirectItems = candidate.Count.DirectItems,
                BlockItems = candidate.Count.BlockItems,
                LastValueDate = AsUtc(candidate.Count.LastValueDate),
                HasValues = candidate.HasValues,
                HasCustomEditor = candidate.HasCustomEditor
            };

            return item;
        }

        private static DateTimeOffset? AsUtc(DateTime? value)
        {
            if (value == null)
            {
                return null;
            }

            DateTime utcValue = value.Value.Kind switch
            {
                DateTimeKind.Utc => value.Value,
                DateTimeKind.Local => value.Value.ToUniversalTime(),
                _ => DateTime.SpecifyKind(value.Value, DateTimeKind.Utc)
            };

            var offset = new DateTimeOffset(utcValue);

            return offset;
        }
    }
}
