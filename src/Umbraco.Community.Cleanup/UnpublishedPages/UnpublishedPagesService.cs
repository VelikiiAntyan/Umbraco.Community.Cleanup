using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using NPoco;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Actions;
using Umbraco.Cms.Core.Cache;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Models.Membership.Permissions;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Actions;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;
using Umbraco.Extensions;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.UnpublishedPages
{
    public interface IUnpublishedPagesService
    {
        UnpublishedPagesPageResponseModel GetPage(UnpublishedPagesFilterModel filter, UnpublishedPagesOrderBy orderBy, bool orderDescending, int skip, int take);

        UnpublishedPagesFilterOptionsResponseModel GetFilterOptions(UnpublishedPagesFilterModel filter);

        AnalysisTotalsModel GetTotalsForAllUsers(UnpublishedPagesFilterModel filter);

        bool CanSeeAllPages();

        UnpublishedPageUsesResponseModel GetUses(IEnumerable<Guid> ids, ISet<Guid> allowedIds, CancellationToken cancellationToken);

        Task<List<DeleteUnpublishedPageResultModel>> Delete(List<Guid> ids, ISet<Guid> allowedIds, Guid userKey, CancellationToken cancellationToken);
    }

    public class UnpublishedPagesService : IUnpublishedPagesService
    {
        private const int _rootId = UmbracoConstants.System.Root;
        private const int _maxUsesPerItem = 10;
        private const int _maxIdsPerQuery = 1000;
        private const int _maxPathsPerQuery = 200;
        private const string _relateParentOnDeleteAlias = UmbracoConstants.Conventions.RelationTypes.RelateParentDocumentOnDeleteAlias;
        private const string _browsePermission = ActionBrowse.ActionLetter;
        private const string _wasPublishedSql = "SELECT 1 FROM umbracoContentVersion pcv INNER JOIN umbracoDocumentVersion pdv ON pdv.id = pcv.id WHERE pcv.nodeId = n.id AND pdv.published = 1";
        private const string _publishedVersionTableSql = "(SELECT pcv.nodeId, 1 AS wasPublished, MAX(pcv.versionDate) AS lastPublishDate FROM umbracoContentVersion pcv INNER JOIN umbracoDocumentVersion pdv ON pdv.id = pcv.id INNER JOIN umbracoDocument pd ON pd.nodeId = pcv.nodeId WHERE pdv.published = 1 AND pd.published = 0 GROUP BY pcv.nodeId) pv";

        private static readonly Guid _documentObjectType = UmbracoConstants.ObjectTypes.Document;

        private static readonly string? _documentEntityType = UmbracoObjectTypes.Document.GetName();

        private static readonly string _unpublishAuditType = AuditType.Unpublish.ToString();

        private static readonly string _releaseScheduleAction = ContentScheduleAction.Release.ToString();

        private static readonly TimeSpan _changedSinceMargin = TimeSpan.FromHours(1);

        private readonly IScopeProvider _scopeProvider;
        private readonly IPageLinkAnalysisService _pageLinkAnalysisService;
        private readonly IPageLinkReader _pageLinkReader;
        private readonly IKeptPageReader _keptPageReader;
        private readonly IContentEditingService _contentEditingService;
        private readonly IUserService _userService;
        private readonly IEntityService _entityService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
        private readonly IOptionsMonitor<ContentSettings> _contentSettings;
        private readonly AppCaches _appCaches;
        private readonly IActionLogger _actionLogger;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly ILogger<UnpublishedPagesService> _logger;
        private readonly UnpublishedPagesConfiguration _configuration;

        public UnpublishedPagesService(
            IScopeProvider scopeProvider,
            IPageLinkAnalysisService pageLinkAnalysisService,
            IPageLinkReader pageLinkReader,
            IKeptPageReader keptPageReader,
            IContentEditingService contentEditingService,
            IUserService userService,
            IEntityService entityService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
            IOptionsMonitor<ContentSettings> contentSettings,
            AppCaches appCaches,
            IActionLogger actionLogger,
            IAnalysisHistoryService analysisHistoryService,
            ILogger<UnpublishedPagesService> logger,
            IOptions<UnpublishedPagesConfiguration> configuration)
        {
            _scopeProvider = scopeProvider;
            _pageLinkAnalysisService = pageLinkAnalysisService;
            _pageLinkReader = pageLinkReader;
            _keptPageReader = keptPageReader;
            _contentEditingService = contentEditingService;
            _userService = userService;
            _entityService = entityService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
            _contentSettings = contentSettings;
            _appCaches = appCaches;
            _actionLogger = actionLogger;
            _analysisHistoryService = analysisHistoryService;
            _logger = logger;
            _configuration = configuration.Value;
        }

        public UnpublishedPagesPageResponseModel GetPage(UnpublishedPagesFilterModel filter, UnpublishedPagesOrderBy orderBy, bool orderDescending, int skip, int take)
        {
            var page = new UnpublishedPagesPageResponseModel();

            LastAnalysisModel? lastAnalysis = _pageLinkAnalysisService.GetLastAnalysis();
            if (lastAnalysis == null)
            {
                return page;
            }

            IUser? user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;
            if (user == null)
            {
                return page;
            }

            List<string>? startNodePaths = GetStartNodePaths(user);
            if (startNodePaths != null && startNodePaths.Count == 0)
            {
                return page;
            }

            BrowsePermissionsModel browsePermissions = GetBrowsePermissions(user);

            UnpublishedPagesOrderBy sqlOrderBy = orderBy;
            if (orderBy == UnpublishedPagesOrderBy.PagesBelow || orderBy == UnpublishedPagesOrderBy.RootPage)
            {
                sqlOrderBy = UnpublishedPagesOrderBy.Name;
            }

            var shownPages = new List<PagePathRowModel>();
            List<PagePathRowModel> pageRows;
            List<RootPageRowModel> rootPages;
            Dictionary<int, PagesBelowModel> pagesBelow;
            Dictionary<int, UnpublishedPageDetailsRowModel> details;
            Dictionary<int, UnpublishedPageAuditRowModel> lastUnpublishes;
            Dictionary<int, UnpublishedPagePublishRowModel> lastPublishes;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                pagesBelow = GetPagesBelow(scope);

                HashSet<int> hiddenPages = GetHiddenPages(scope);

                Sql<ISqlContext> sql = BuildPageSql(
                    scope,
                    "n.id AS Id, n.path AS Path",
                    filter,
                    startNodePaths,
                    joinTypeName: sqlOrderBy == UnpublishedPagesOrderBy.Type,
                    joinLastUnpublish: sqlOrderBy == UnpublishedPagesOrderBy.Unpublished,
                    joinPublishedVersion: sqlOrderBy == UnpublishedPagesOrderBy.State || sqlOrderBy == UnpublishedPagesOrderBy.LastPublished);

                sql = AddOrderBy(sql, sqlOrderBy, orderDescending);

                List<PagePathRowModel> candidates = scope.Database.Fetch<PagePathRowModel>(sql);
                foreach (PagePathRowModel candidate in candidates)
                {
                    bool isHidden = hiddenPages.Contains(candidate.Id);
                    bool isHiddenByFilter = filter.HidePagesWithPublishedPagesBelow && HasPublishedPagesBelow(pagesBelow, candidate.Id);
                    bool isInRootPage = filter.RootPageId == null || GetRootPageId(candidate.Path) == filter.RootPageId.Value;
                    bool canBrowse = CanBrowse(browsePermissions, candidate.Path);
                    if (isHidden || isHiddenByFilter || isInRootPage == false || canBrowse == false)
                    {
                        continue;
                    }

                    shownPages.Add(candidate);
                }

                rootPages = GetRootPages(scope);

                if (orderBy == UnpublishedPagesOrderBy.RootPage)
                {
                    shownPages = SortByRootPage(shownPages, rootPages, orderDescending);
                }

                if (orderBy == UnpublishedPagesOrderBy.PagesBelow && orderDescending)
                {
                    shownPages = shownPages
                        .OrderByDescending(x => GetPagesBelowTotal(pagesBelow, x.Id))
                        .ToList();
                }

                if (orderBy == UnpublishedPagesOrderBy.PagesBelow && orderDescending == false)
                {
                    shownPages = shownPages
                        .OrderBy(x => GetPagesBelowTotal(pagesBelow, x.Id))
                        .ToList();
                }

                page.Total = shownPages.Count;

                pageRows = shownPages
                    .Skip(skip)
                    .Take(take)
                    .ToList();

                List<int> pageIds = pageRows
                    .Select(x => x.Id)
                    .ToList();

                details = GetDetails(scope, pageIds);
                lastUnpublishes = GetLastUnpublishes(scope, pageIds);
                lastPublishes = GetLastPublishes(scope, pageIds);
            }

            var userIds = new HashSet<int>();
            foreach (UnpublishedPageDetailsRowModel row in details.Values)
            {
                if (row.NodeUser != null)
                {
                    userIds.Add(row.NodeUser.Value);
                }

                if (row.LastEditUserId != null)
                {
                    userIds.Add(row.LastEditUserId.Value);
                }
            }

            foreach (UnpublishedPageAuditRowModel row in lastUnpublishes.Values)
            {
                if (row.UserId != null)
                {
                    userIds.Add(row.UserId.Value);
                }
            }

            foreach (UnpublishedPagePublishRowModel row in lastPublishes.Values)
            {
                if (row.UserId != null)
                {
                    userIds.Add(row.UserId.Value);
                }
            }

            Dictionary<int, string> userNames = GetUserNames(userIds);
            Dictionary<int, string?> rootPageNames = rootPages.ToDictionary(x => x.Id, x => x.Name);

            foreach (PagePathRowModel pageRow in pageRows)
            {
                UnpublishedPageDetailsRowModel? row = details.GetValueOrDefault(pageRow.Id);
                if (row == null)
                {
                    continue;
                }

                int rootPageId = GetRootPageId(pageRow.Path);
                UnpublishedPagePublishRowModel? lastPublish = lastPublishes.GetValueOrDefault(row.Id);

                UnpublishedPageState state = UnpublishedPageState.NeverPublished;
                if (lastPublish != null)
                {
                    state = UnpublishedPageState.Unpublished;
                }

                var item = new UnpublishedPageResponseModel
                {
                    Id = row.UniqueId,
                    Name = row.Name ?? string.Empty,
                    Icon = row.Icon,
                    RootPageName = rootPageNames.GetValueOrDefault(rootPageId),
                    TypeName = row.TypeName,
                    State = state,
                    CreateDate = AsUtc(row.CreateDate),
                    PagesBelow = GetPagesBelowTotal(pagesBelow, row.Id),
                    HasPublishedPagesBelow = HasPublishedPagesBelow(pagesBelow, row.Id)
                };

                if (row.NodeUser != null)
                {
                    item.CreatorName = userNames.GetValueOrDefault(row.NodeUser.Value);
                }

                if (row.LastEditDate != null)
                {
                    item.LastEditDate = AsUtc(row.LastEditDate.Value);
                }

                if (row.LastEditUserId != null)
                {
                    item.LastEditUserName = userNames.GetValueOrDefault(row.LastEditUserId.Value);
                }

                if (lastPublish != null)
                {
                    item.LastPublishDate = AsUtc(lastPublish.VersionDate);
                    if (lastPublish.UserId != null)
                    {
                        item.LastPublishUserName = userNames.GetValueOrDefault(lastPublish.UserId.Value);
                    }
                }

                UnpublishedPageAuditRowModel? lastUnpublish = lastUnpublishes.GetValueOrDefault(row.Id);
                if (lastUnpublish != null)
                {
                    item.UnpublishDate = AsUtc(lastUnpublish.Datestamp);
                    if (lastUnpublish.UserId != null)
                    {
                        item.UnpublishUserName = userNames.GetValueOrDefault(lastUnpublish.UserId.Value);
                    }
                }

                page.Items.Add(item);
            }

            return page;
        }

        public UnpublishedPagesFilterOptionsResponseModel GetFilterOptions(UnpublishedPagesFilterModel filter)
        {
            var options = new UnpublishedPagesFilterOptionsResponseModel();

            LastAnalysisModel? lastAnalysis = _pageLinkAnalysisService.GetLastAnalysis();
            if (lastAnalysis == null)
            {
                return options;
            }

            IUser? user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;
            if (user == null)
            {
                return options;
            }

            List<string>? startNodePaths = GetStartNodePaths(user);
            if (startNodePaths != null && startNodePaths.Count == 0)
            {
                return options;
            }

            BrowsePermissionsModel browsePermissions = GetBrowsePermissions(user);

            var rootPageCounts = new Dictionary<int, int>();
            var typeCounts = new Dictionary<int, int>();
            var creatorCounts = new Dictionary<int, int>();
            var stateCounts = new Dictionary<UnpublishedPageState, int>
            {
                [UnpublishedPageState.NeverPublished] = 0,
                [UnpublishedPageState.Unpublished] = 0
            };

            List<RootPageRowModel> rootPages;
            List<DocumentTypeOptionRowModel> typeRows;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                var pagesBelow = new Dictionary<int, PagesBelowModel>();
                if (filter.HidePagesWithPublishedPagesBelow)
                {
                    pagesBelow = GetPagesBelow(scope);
                }

                HashSet<int> hiddenPages = GetHiddenPages(scope);

                Sql<ISqlContext> sql = BuildPageSql(
                    scope,
                    "n.id AS Id, n.path AS Path, c.contentTypeId AS ContentTypeId, n.nodeUser AS NodeUser, cv.versionDate AS VersionDate, pv.wasPublished AS WasPublished",
                    new UnpublishedPagesFilterModel(),
                    startNodePaths,
                    joinTypeName: false,
                    joinLastUnpublish: false,
                    joinPublishedVersion: true);

                List<UnpublishedPageOptionRowModel> rows = scope.Database.Fetch<UnpublishedPageOptionRowModel>(sql);
                foreach (UnpublishedPageOptionRowModel row in rows)
                {
                    bool isHidden = hiddenPages.Contains(row.Id);
                    bool canBrowse = CanBrowse(browsePermissions, row.Path);
                    if (isHidden || canBrowse == false)
                    {
                        continue;
                    }

                    int rootPageId = GetRootPageId(row.Path);
                    UnpublishedPageState state = row.WasPublished == null ? UnpublishedPageState.NeverPublished : UnpublishedPageState.Unpublished;

                    bool isHiddenByFilter = filter.HidePagesWithPublishedPagesBelow && HasPublishedPagesBelow(pagesBelow, row.Id);
                    bool isInDates = (filter.LastEditedFrom == null || row.VersionDate >= filter.LastEditedFrom.Value.UtcDateTime)
                        && (filter.LastEditedTo == null || row.VersionDate < filter.LastEditedTo.Value.UtcDateTime);

                    bool isShown = isHiddenByFilter == false && isInDates;
                    bool isInRootPage = filter.RootPageId == null || rootPageId == filter.RootPageId.Value;
                    bool isType = filter.DocumentTypeId == null || row.ContentTypeId == filter.DocumentTypeId.Value;
                    bool isState = filter.State == null || state == filter.State.Value;
                    bool isCreator = filter.CreatorId == null || row.NodeUser == filter.CreatorId.Value;

                    rootPageCounts.TryAdd(rootPageId, 0);
                    if (isShown && isType && isState && isCreator)
                    {
                        rootPageCounts[rootPageId]++;
                    }

                    typeCounts.TryAdd(row.ContentTypeId, 0);
                    if (isShown && isInRootPage && isState && isCreator)
                    {
                        typeCounts[row.ContentTypeId]++;
                    }

                    if (isShown && isInRootPage && isType && isCreator)
                    {
                        stateCounts[state]++;
                    }

                    if (row.NodeUser == null)
                    {
                        continue;
                    }

                    creatorCounts.TryAdd(row.NodeUser.Value, 0);
                    if (isShown && isInRootPage && isType && isState)
                    {
                        creatorCounts[row.NodeUser.Value]++;
                    }
                }

                rootPages = GetRootPages(scope);
                typeRows = GetDocumentTypeRows(scope, typeCounts.Keys);
            }

            foreach (RootPageRowModel rootPage in rootPages)
            {
                bool hasPages = rootPageCounts.TryGetValue(rootPage.Id, out int count);
                if (hasPages == false)
                {
                    continue;
                }

                var option = new RootPageOptionResponseModel
                {
                    Id = rootPage.Id,
                    Name = rootPage.Name ?? rootPage.Id.ToString(),
                    Count = count
                };

                options.RootPages.Add(option);
            }

            options.RootPages = options.RootPages
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToList();

            foreach (DocumentTypeOptionRowModel typeRow in typeRows)
            {
                var option = new DocumentTypeOptionResponseModel
                {
                    Id = typeRow.Id,
                    Name = typeRow.Name ?? typeRow.Id.ToString(),
                    Alias = typeRow.Alias ?? string.Empty,
                    Count = typeCounts[typeRow.Id]
                };

                options.DocumentTypes.Add(option);
            }

            options.DocumentTypes = options.DocumentTypes
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToList();

            options.States = stateCounts
                .Select(x => new PageStateOptionResponseModel { State = x.Key, Count = x.Value })
                .ToList();

            options.Creators = GetUserOptions(creatorCounts);

            return options;
        }

        public AnalysisTotalsModel GetTotalsForAllUsers(UnpublishedPagesFilterModel filter)
        {
            var totals = new AnalysisTotalsModel();
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Dictionary<int, PagesBelowModel> pagesBelow = GetPagesBelow(scope);
                HashSet<int> hiddenPages = GetHiddenPages(scope);

                Sql<ISqlContext> sql = BuildPageSql(
                    scope,
                    "n.id AS Id, n.path AS Path",
                    filter,
                    null,
                    joinTypeName: false,
                    joinLastUnpublish: false,
                    joinPublishedVersion: false);

                List<PagePathRowModel> pages = scope.Database.Fetch<PagePathRowModel>(sql);
                foreach (PagePathRowModel page in pages)
                {
                    bool isHidden = hiddenPages.Contains(page.Id);
                    bool isHiddenByFilter = filter.HidePagesWithPublishedPagesBelow && HasPublishedPagesBelow(pagesBelow, page.Id);
                    bool isInRootPage = filter.RootPageId == null || GetRootPageId(page.Path) == filter.RootPageId.Value;
                    if (isHidden || isHiddenByFilter || isInRootPage == false)
                    {
                        continue;
                    }

                    totals.ItemCount++;
                }
            }

            return totals;
        }

        public bool CanSeeAllPages()
        {
            IUser? user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;
            if (user == null)
            {
                return false;
            }

            List<string>? startNodePaths = GetStartNodePaths(user);
            if (startNodePaths != null)
            {
                return false;
            }

            BrowsePermissionsModel browsePermissions = GetBrowsePermissions(user);
            if (browsePermissions.IsSameForAllPages)
            {
                return browsePermissions.CanBrowseAllPages;
            }

            bool canSeeAllPages = browsePermissions.Groups.Any(x => x.CanBrowseByDefault && x.CanBrowseByPage.Values.All(y => y));

            return canSeeAllPages;
        }

        public UnpublishedPageUsesResponseModel GetUses(IEnumerable<Guid> ids, ISet<Guid> allowedIds, CancellationToken cancellationToken)
        {
            var response = new UnpublishedPageUsesResponseModel();

            LastAnalysisModel? lastAnalysis = _pageLinkAnalysisService.GetLastAnalysis();
            Guid[] keys = ids
                .Distinct()
                .ToArray();

            if (lastAnalysis == null || keys.Length == 0)
            {
                return response;
            }

            List<UnpublishedPageItemRowModel> pages;
            BlockedPagesModel blockedPages;
            Dictionary<int, PagesBelowModel> pagesBelow;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                pages = GetPageItems(scope, keys)
                    .Where(x => x.Trashed == false)
                    .ToList();

                if (pages.Count == 0)
                {
                    return response;
                }

                blockedPages = GetBlockedPages(scope, lastAnalysis.StartedUtc - _changedSinceMargin, cancellationToken);
                pagesBelow = CountPagesBelow(scope, pages);
            }

            ILookup<int, UnpublishedPageUseRowModel> useRowsByPageId = blockedPages.UseRows.ToLookup(x => x.PageId);
            ILookup<int, (string Source, UnpublishedPageUseKind Kind)> sourcesByPageId = blockedPages.SourceUses.ToLookup(x => x.PageId, x => (x.Source, x.Kind));

            foreach (UnpublishedPageItemRowModel page in pages)
            {
                PagesBelowModel pageBelow = pagesBelow.GetValueOrDefault(page.Id) ?? new PagesBelowModel();

                bool isAllowed = allowedIds.Contains(page.UniqueId);
                DeleteUnpublishedPageStatus? notMovedStatus = GetNotMovedStatus(page, isAllowed, blockedPages, pagesBelow);
                if (notMovedStatus == null && blockedPages.MoveRefusedPages.Contains(page.Id))
                {
                    notMovedStatus = DeleteUnpublishedPageStatus.MoveRefused;
                }

                UnpublishedPageUsesItemResponseModel item = BuildUsesItem(page, useRowsByPageId[page.Id], sourcesByPageId[page.Id], pageBelow);
                item.NotMovedStatus = notMovedStatus;
                response.Items.Add(item);
            }

            return response;
        }

        public async Task<List<DeleteUnpublishedPageResultModel>> Delete(List<Guid> ids, ISet<Guid> allowedIds, Guid userKey, CancellationToken cancellationToken)
        {
            var results = new List<DeleteUnpublishedPageResultModel>();

            LastAnalysisModel? lastAnalysis = _pageLinkAnalysisService.GetLastAnalysis();
            if (lastAnalysis == null)
            {
                foreach (Guid id in ids)
                {
                    results.Add(new DeleteUnpublishedPageResultModel { Id = id, Status = DeleteUnpublishedPageStatus.NotAnalyzed });
                }

                return results;
            }

            BlockedPagesModel blockedPages;
            Dictionary<int, PagesBelowModel> pagesBelow;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                List<UnpublishedPageItemRowModel> activePages = GetPageItems(scope, ids.ToArray())
                    .Where(x => x.Trashed == false)
                    .ToList();

                blockedPages = GetBlockedPages(scope, lastAnalysis.StartedUtc - _changedSinceMargin, cancellationToken);
                pagesBelow = CountPagesBelow(scope, activePages);
            }

            foreach (Guid id in ids)
            {
                bool isAllowed = allowedIds.Contains(id);

                DeleteUnpublishedPageResultModel result;
                try
                {
                    result = await MoveToRecycleBin(id, isAllowed, userKey, blockedPages, pagesBelow);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Could not move the page {pageKey} to the recycle bin", id);
                    result = GetResultAfterError(id);
                }

                results.Add(result);
            }

            int movedCount = results.Count(x => x.Status == DeleteUnpublishedPageStatus.MovedToRecycleBin);
            _actionLogger.LogResult("Unpublished pages", ActionLogger.Moved, movedCount, results.Count);
            _analysisHistoryService.AddRemovedItems(PageLinkAnalysisService.AnalysisName, movedCount);

            List<Guid> refusedIds = results
                .Where(x => x.Status == DeleteUnpublishedPageStatus.MoveRefused)
                .Select(x => x.Id)
                .ToList();

            if (refusedIds.Count == 0)
            {
                return results;
            }

            HashSet<Guid> referencedByActiveItemIds = GetIdsReferencedByActiveItems(refusedIds);
            foreach (DeleteUnpublishedPageResultModel result in results)
            {
                bool isReferencedOnlyByTrashedItems = result.Status == DeleteUnpublishedPageStatus.MoveRefused
                    && referencedByActiveItemIds.Contains(result.Id) == false;

                if (isReferencedOnlyByTrashedItems)
                {
                    result.Status = DeleteUnpublishedPageStatus.ReferencedByTrashedItem;
                }
            }

            return results;
        }

        private async Task<DeleteUnpublishedPageResultModel> MoveToRecycleBin(Guid id, bool isAllowed, Guid userKey, BlockedPagesModel blockedPages, Dictionary<int, PagesBelowModel> pagesBelow)
        {
            var result = new DeleteUnpublishedPageResultModel { Id = id };

            UnpublishedPageItemRowModel? page = GetPageItem(id);
            if (page == null)
            {
                result.Status = DeleteUnpublishedPageStatus.NotFound;
                return result;
            }

            result.Name = page.Name;

            if (page.Trashed)
            {
                result.Status = DeleteUnpublishedPageStatus.MovedToRecycleBin;
                return result;
            }

            DeleteUnpublishedPageStatus? notMovedStatus = GetNotMovedStatus(page, isAllowed, blockedPages, pagesBelow);
            if (notMovedStatus != null)
            {
                result.Status = notMovedStatus.Value;
                return result;
            }

            Attempt<IContent?, ContentEditingOperationStatus> attempt = await _contentEditingService.MoveToRecycleBinAsync(id, userKey);
            if (attempt.Success)
            {
                result.Status = DeleteUnpublishedPageStatus.MovedToRecycleBin;
                return result;
            }

            _logger.LogWarning("Umbraco did not move the page {name} ({id}) to the recycle bin: {reason}", page.Name, id, attempt.Status);

            switch (attempt.Status)
            {
                case ContentEditingOperationStatus.NotFound:
                    result.Status = DeleteUnpublishedPageStatus.NotFound;
                    break;
                case ContentEditingOperationStatus.CannotMoveToRecycleBinWhenReferenced:
                case ContentEditingOperationStatus.CannotDeleteWhenReferenced:
                    result.Status = DeleteUnpublishedPageStatus.MoveRefused;
                    break;
                default:
                    result.Status = DeleteUnpublishedPageStatus.Failed;
                    result.Message = attempt.Status.ToString();
                    break;
            }

            return result;
        }

        private DeleteUnpublishedPageStatus? GetNotMovedStatus(UnpublishedPageItemRowModel page, bool isAllowed, BlockedPagesModel blockedPages, Dictionary<int, PagesBelowModel> pagesBelow)
        {
            if (isAllowed == false)
            {
                return DeleteUnpublishedPageStatus.NotAllowed;
            }

            if (IsSkippedDocumentType(page.ContentTypeAlias))
            {
                return DeleteUnpublishedPageStatus.Skipped;
            }

            if (page.Published)
            {
                return DeleteUnpublishedPageStatus.Published;
            }

            if (HasPublishedPagesBelow(pagesBelow, page.Id))
            {
                return DeleteUnpublishedPageStatus.HasPublishedPagesBelow;
            }

            if (blockedPages.UsedPages.Contains(page.Id))
            {
                return DeleteUnpublishedPageStatus.InUse;
            }

            if (blockedPages.PagesWithUsedPagesBelow.Contains(page.Id))
            {
                return DeleteUnpublishedPageStatus.HasUsedPagesBelow;
            }

            if (blockedPages.KeptPages.Contains(page.Id))
            {
                return DeleteUnpublishedPageStatus.Kept;
            }

            if (blockedPages.PagesWithKeptPagesBelow.Contains(page.Id))
            {
                return DeleteUnpublishedPageStatus.HasKeptPagesBelow;
            }

            if (blockedPages.ScheduledPages.Contains(page.Id))
            {
                return DeleteUnpublishedPageStatus.Scheduled;
            }

            if (blockedPages.PagesWithScheduledPagesBelow.Contains(page.Id))
            {
                return DeleteUnpublishedPageStatus.HasScheduledPagesBelow;
            }

            return null;
        }

        private DeleteUnpublishedPageResultModel GetResultAfterError(Guid id)
        {
            var result = new DeleteUnpublishedPageResultModel
            {
                Id = id,
                Status = DeleteUnpublishedPageStatus.Failed
            };

            UnpublishedPageItemRowModel? page = GetPageItem(id);
            if (page == null)
            {
                return result;
            }

            result.Name = page.Name;

            if (page.Trashed)
            {
                result.Status = DeleteUnpublishedPageStatus.MovedToRecycleBin;
            }

            return result;
        }

        private UnpublishedPageItemRowModel? GetPageItem(Guid id)
        {
            UnpublishedPageItemRowModel? page;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                page = GetPageItems(scope, new[] { id }).FirstOrDefault();
            }

            return page;
        }

        private bool IsSkippedDocumentType(string? alias)
        {
            if (string.IsNullOrWhiteSpace(alias))
            {
                return false;
            }

            bool isSkipped = GetSkippedDocumentTypes().Contains(alias, StringComparer.OrdinalIgnoreCase);

            return isSkipped;
        }

        private List<string> GetSkippedDocumentTypes()
        {
            List<string> aliases = _configuration.SkipDocumentTypes
                .Where(x => string.IsNullOrWhiteSpace(x) == false)
                .Select(x => x.Trim())
                .ToList();

            return aliases;
        }

        private HashSet<Guid> GetIdsReferencedByActiveItems(List<Guid> pageKeys)
        {
            List<Guid> ids;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("DISTINCT n.uniqueId")
                    .From("umbracoRelation r")
                    .InnerJoin("umbracoRelationType rt").On("rt.id = r.relType")
                    .InnerJoin("umbracoNode n").On("n.id = r.childId")
                    .InnerJoin("umbracoNode p").On("p.id = r.parentId")
                    .Where("rt.alias <> @0", _relateParentOnDeleteAlias)
                    .Where("p.trashed = 0")
                    .Where("n.uniqueId IN (@0)", pageKeys);

                ids = scope.Database.Fetch<Guid>(sql);
            }

            var referencedIds = new HashSet<Guid>(ids);

            return referencedIds;
        }

        private Sql<ISqlContext> BuildPageSql(
            IScope scope,
            string select,
            UnpublishedPagesFilterModel filter,
            List<string>? startNodePaths,
            bool joinTypeName,
            bool joinLastUnpublish,
            bool joinPublishedVersion)
        {
            string current = scope.SqlContext.SqlSyntax.GetQuotedColumnName("current");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select(select)
                .From("umbracoNode n")
                .InnerJoin("umbracoDocument d").On("d.nodeId = n.id")
                .InnerJoin("umbracoContent c").On("c.nodeId = n.id")
                .InnerJoin("cmsContentType ct").On("ct.nodeId = c.contentTypeId")
                .InnerJoin("umbracoContentVersion cv").On($"cv.nodeId = n.id AND cv.{current} = 1");

            if (joinTypeName)
            {
                sql = sql.InnerJoin("umbracoNode tn").On("tn.id = ct.nodeId");
            }

            if (joinLastUnpublish)
            {
                sql = sql.LeftJoin("umbracoLog l").On("l.id = (SELECT MAX(ul.id) FROM umbracoLog ul WHERE ul.NodeId = n.id AND ul.entityType = @0 AND ul.logHeader = @1)", _documentEntityType, _unpublishAuditType);
            }

            if (joinPublishedVersion)
            {
                sql = sql.LeftJoin(_publishedVersionTableSql).On("pv.nodeId = n.id");
            }

            sql = sql
                .Where("n.nodeObjectType = @0", _documentObjectType)
                .Where("n.trashed = 0")
                .Where("d.published = 0");

            List<string> skipDocumentTypes = GetSkippedDocumentTypes();
            if (skipDocumentTypes.Count > 0)
            {
                sql = sql.Where("ct.alias NOT IN (@0)", skipDocumentTypes);
            }

            if (filter.DocumentTypeId != null)
            {
                sql = sql.Where("c.contentTypeId = @0", filter.DocumentTypeId.Value);
            }

            if (filter.State == UnpublishedPageState.NeverPublished)
            {
                sql = sql.Where($"NOT EXISTS ({_wasPublishedSql})");
            }

            if (filter.State == UnpublishedPageState.Unpublished)
            {
                sql = sql.Where($"EXISTS ({_wasPublishedSql})");
            }

            if (filter.CreatorId != null)
            {
                sql = sql.Where("n.nodeUser = @0", filter.CreatorId.Value);
            }

            if (filter.LastEditedFrom != null)
            {
                sql = sql.Where("cv.versionDate >= @0", filter.LastEditedFrom.Value.UtcDateTime);
            }

            if (filter.LastEditedTo != null)
            {
                sql = sql.Where("cv.versionDate < @0", filter.LastEditedTo.Value.UtcDateTime);
            }

            if (startNodePaths != null)
            {
                var conditions = new List<string>();
                var parameters = new List<object>();
                foreach (string startNodePath in startNodePaths)
                {
                    conditions.Add($"n.path = @{parameters.Count} OR n.path LIKE @{parameters.Count + 1}");
                    parameters.Add(startNodePath);
                    parameters.Add(startNodePath + ",%");
                }

                string startNodeCondition = "(" + string.Join(" OR ", conditions) + ")";
                sql = sql.Where(startNodeCondition, parameters.ToArray());
            }

            return sql;
        }

        private static Sql<ISqlContext> AddOrderBy(Sql<ISqlContext> sql, UnpublishedPagesOrderBy orderBy, bool orderDescending)
        {
            string direction = orderDescending ? "DESC" : "ASC";

            string orderByColumns;
            switch (orderBy)
            {
                case UnpublishedPagesOrderBy.Type:
                    orderByColumns = $"tn.text {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnpublishedPagesOrderBy.State:
                    orderByColumns = $"pv.wasPublished {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnpublishedPagesOrderBy.Created:
                    orderByColumns = $"n.createDate {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnpublishedPagesOrderBy.LastEdited:
                    orderByColumns = $"cv.versionDate {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnpublishedPagesOrderBy.LastPublished:
                    orderByColumns = $"pv.lastPublishDate {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnpublishedPagesOrderBy.Unpublished:
                    orderByColumns = $"l.Datestamp {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                default:
                    orderByColumns = $"n.text {direction}, n.uniqueId {direction}";
                    break;
            }

            Sql<ISqlContext> orderedSql = sql.OrderBy(orderByColumns);

            return orderedSql;
        }

        private static List<RootPageRowModel> GetRootPages(IScope scope)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("id AS Id, text AS Name")
                .From("umbracoNode")
                .Where("parentId = @0", _rootId)
                .Where("nodeObjectType = @0", _documentObjectType)
                .Where("trashed = 0")
                .OrderBy("text, id");

            List<RootPageRowModel> rootPages = scope.Database.Fetch<RootPageRowModel>(sql);

            return rootPages;
        }

        private static List<PagePathRowModel> SortByRootPage(List<PagePathRowModel> pages, List<RootPageRowModel> sortedRootPages, bool orderDescending)
        {
            var positions = new Dictionary<int, int>();
            foreach (RootPageRowModel rootPage in sortedRootPages)
            {
                positions[rootPage.Id] = positions.Count + 1;
            }

            if (orderDescending)
            {
                List<PagePathRowModel> descendingPages = pages
                    .OrderByDescending(x => positions.GetValueOrDefault(GetRootPageId(x.Path)))
                    .ToList();

                return descendingPages;
            }

            List<PagePathRowModel> ascendingPages = pages
                .OrderBy(x => positions.GetValueOrDefault(GetRootPageId(x.Path)))
                .ToList();

            return ascendingPages;
        }

        private static int GetRootPageId(string? path)
        {
            string[] pathIds = (path ?? string.Empty).Split(',', 3);
            if (pathIds.Length < 2)
            {
                return 0;
            }

            int.TryParse(pathIds[1], out int rootPageId);

            return rootPageId;
        }

        private static Dictionary<int, PagesBelowModel> GetPagesBelow(IScope scope)
        {
            bool isSqlServer = scope.SqlContext.SqlSyntax.ProviderName == Constants.SqlServerProviderName;
            string pathBelowCondition = isSqlServer
                ? "k.path LIKE CONCAT(p.path, ',%')"
                : "k.path > p.path || ',' AND k.path < p.path || '-'";

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("p.id AS Id, COUNT(*) AS Total, SUM(CASE WHEN kd.published = 1 THEN 1 ELSE 0 END) AS Published")
                .From("umbracoNode p")
                .InnerJoin("umbracoDocument pd").On("pd.nodeId = p.id")
                .InnerJoin("umbracoNode k").On(pathBelowCondition)
                .InnerJoin("umbracoDocument kd").On("kd.nodeId = k.id")
                .Where("p.nodeObjectType = @0", _documentObjectType)
                .Where("p.trashed = 0")
                .Where("pd.published = 0")
                .Where("EXISTS (SELECT 1 FROM umbracoNode pc WHERE pc.parentId = p.id)")
                .GroupBy("p.id");

            List<PagesBelowRowModel> rows = scope.Database.Fetch<PagesBelowRowModel>(sql);

            var pagesBelow = new Dictionary<int, PagesBelowModel>();
            foreach (PagesBelowRowModel row in rows)
            {
                pagesBelow[row.Id] = row;
            }

            return pagesBelow;
        }

        private static Dictionary<int, PagesBelowModel> CountPagesBelow(IScope scope, IEnumerable<PagePathRowModel> pages)
        {
            var pagesBelow = new Dictionary<int, PagesBelowModel>();

            List<PagePathRowModel> pageList = pages
                .Where(x => string.IsNullOrEmpty(x.Path) == false)
                .ToList();

            var pageIds = new HashSet<int>();
            foreach (PagePathRowModel page in pageList)
            {
                pageIds.Add(page.Id);
            }

            var topPaths = new List<string>();
            foreach (PagePathRowModel page in pageList)
            {
                HashSet<int> ancestorIds = ParsePathIds(page.Path);
                ancestorIds.Remove(page.Id);

                bool isBelowAnotherPage = ancestorIds.Overlaps(pageIds);
                if (isBelowAnotherPage == false)
                {
                    topPaths.Add(page.Path!);
                }
            }

            foreach (string[] chunk in topPaths.Chunk(_maxPathsPerQuery))
            {
                var conditions = new List<string>();
                var parameters = new List<object>();
                foreach (string path in chunk)
                {
                    conditions.Add($"k.path LIKE @{parameters.Count}");
                    parameters.Add(path + ",%");
                }

                string pathCondition = "(" + string.Join(" OR ", conditions) + ")";

                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("k.id AS Id, k.path AS Path, kd.published AS Published")
                    .From("umbracoNode k")
                    .InnerJoin("umbracoDocument kd").On("kd.nodeId = k.id")
                    .Where(pathCondition, parameters.ToArray());

                List<PageBelowRowModel> rows = scope.Database.Fetch<PageBelowRowModel>(sql);
                foreach (PageBelowRowModel row in rows)
                {
                    foreach (int ancestorId in ParsePathIds(row.Path))
                    {
                        bool isCountedPage = ancestorId != row.Id && pageIds.Contains(ancestorId);
                        if (isCountedPage == false)
                        {
                            continue;
                        }

                        PagesBelowModel? count = pagesBelow.GetValueOrDefault(ancestorId);
                        if (count == null)
                        {
                            count = new PagesBelowModel();
                            pagesBelow[ancestorId] = count;
                        }

                        count.Total++;
                        if (row.Published)
                        {
                            count.Published++;
                        }
                    }
                }
            }

            return pagesBelow;
        }

        private static int GetPagesBelowTotal(Dictionary<int, PagesBelowModel> pagesBelow, int pageId)
        {
            int total = 0;

            PagesBelowModel? count = pagesBelow.GetValueOrDefault(pageId);
            if (count != null)
            {
                total = count.Total;
            }

            return total;
        }

        private static bool HasPublishedPagesBelow(Dictionary<int, PagesBelowModel> pagesBelow, int pageId)
        {
            PagesBelowModel? count = pagesBelow.GetValueOrDefault(pageId);

            bool hasPublishedPagesBelow = count != null && count.Published > 0;

            return hasPublishedPagesBelow;
        }

        private HashSet<int> GetHiddenPages(IScope scope)
        {
            BlockedPagesModel blockedPages = GetBlockedPages(scope, null, CancellationToken.None);

            var hiddenPages = new HashSet<int>();
            hiddenPages.UnionWith(blockedPages.UsedPages);
            hiddenPages.UnionWith(blockedPages.PagesWithUsedPagesBelow);
            hiddenPages.UnionWith(blockedPages.KeptPages);
            hiddenPages.UnionWith(blockedPages.PagesWithKeptPagesBelow);
            hiddenPages.UnionWith(blockedPages.ScheduledPages);
            hiddenPages.UnionWith(blockedPages.PagesWithScheduledPagesBelow);
            hiddenPages.UnionWith(blockedPages.MoveRefusedPages);

            return hiddenPages;
        }

        private BlockedPagesModel GetBlockedPages(IScope scope, DateTime? changedSinceUtc, CancellationToken cancellationToken)
        {
            var blockedPages = new BlockedPagesModel();

            bool isMoveRefusedWhenReferenced = _contentSettings.CurrentValue.DisableDeleteWhenReferenced;

            List<PageLookupRowModel> pages = _pageLinkReader.ReadPages(scope, onlyUnpublishedPages: true);
            Dictionary<int, string?> pagePaths = pages.ToDictionary(x => x.Id, x => x.Path);
            var finder = new PageReferenceFinder(pages);

            Sql<ISqlContext> relationSql = scope.SqlContext.Sql()
                .Select("r.childId AS PageId, r.parentId AS OwnerId, rt.isDependency AS IsDependency, rt.alias AS RelationTypeAlias")
                .From("umbracoRelation r")
                .InnerJoin("umbracoRelationType rt").On("rt.id = r.relType")
                .InnerJoin("umbracoDocument d").On("d.nodeId = r.childId")
                .Where("d.published = 0");

            var useRows = new List<UnpublishedPageUseRowModel>();

            List<UnpublishedPageUseRowModel> relationRows = scope.Database.Fetch<UnpublishedPageUseRowModel>(relationSql);
            foreach (UnpublishedPageUseRowModel row in relationRows)
            {
                bool isUnpublishedPage = pagePaths.ContainsKey(row.PageId);
                if (isUnpublishedPage == false)
                {
                    continue;
                }

                bool isParentOnDeleteRelation = string.Equals(row.RelationTypeAlias, _relateParentOnDeleteAlias, StringComparison.OrdinalIgnoreCase);
                if (isMoveRefusedWhenReferenced && isParentOnDeleteRelation == false)
                {
                    blockedPages.MoveRefusedPages.Add(row.PageId);
                }

                if (row.IsDependency)
                {
                    useRows.Add(row);
                }
            }

            useRows.AddRange(GetLinkRows(scope));
            if (changedSinceUtc != null)
            {
                useRows.AddRange(GetChangedLinkRows(scope, finder, changedSinceUtc.Value, cancellationToken));
            }

            blockedPages.UseRows = AddPathsAndOwners(scope, useRows, pagePaths);
            blockedPages.SourceUses = _pageLinkReader.FindSourceUses(scope, finder, cancellationToken);

            var usedAncestors = new HashSet<int>();
            foreach (UnpublishedPageUseRowModel row in blockedPages.UseRows)
            {
                if (row.OwnerTrashed)
                {
                    continue;
                }

                HashSet<int> ownerPathIds = ParsePathIds(row.OwnerPath);

                bool isOwnerInPageSubtree = ownerPathIds.Contains(row.PageId);
                if (isOwnerInPageSubtree == false)
                {
                    blockedPages.UsedPages.Add(row.PageId);
                }

                foreach (int ancestorId in ParsePathIds(row.PagePath))
                {
                    bool isAncestor = ancestorId != row.PageId && ancestorId != _rootId;
                    bool isOwnerInAncestorSubtree = ownerPathIds.Contains(ancestorId);
                    if (isAncestor && isOwnerInAncestorSubtree == false)
                    {
                        usedAncestors.Add(ancestorId);
                    }
                }
            }

            foreach ((int pageId, _, _) in blockedPages.SourceUses)
            {
                blockedPages.UsedPages.Add(pageId);

                foreach (int ancestorId in ParsePathIds(pagePaths[pageId]))
                {
                    bool isAncestor = ancestorId != pageId && ancestorId != _rootId;
                    if (isAncestor)
                    {
                        usedAncestors.Add(ancestorId);
                    }
                }
            }

            blockedPages.PagesWithUsedPagesBelow = GetUnpublishedPageIds(scope, usedAncestors);

            List<PagePathRowModel> keptRows = _keptPageReader.ReadKeptPages(scope, pagePaths);
            blockedPages.KeptPages.UnionWith(keptRows.Select(x => x.Id));
            blockedPages.PagesWithKeptPagesBelow = GetUnpublishedAncestorIds(scope, keptRows);

            Sql<ISqlContext> scheduleSql = scope.SqlContext.Sql()
                .Select("DISTINCT n.id AS Id, n.path AS Path")
                .From("umbracoContentSchedule s")
                .InnerJoin("umbracoNode n").On("n.id = s.nodeId")
                .Where("s.action = @0", _releaseScheduleAction)
                .Where("n.trashed = 0");

            List<PagePathRowModel> scheduledRows = scope.Database.Fetch<PagePathRowModel>(scheduleSql);
            blockedPages.ScheduledPages.UnionWith(scheduledRows.Select(x => x.Id));
            blockedPages.PagesWithScheduledPagesBelow = GetUnpublishedAncestorIds(scope, scheduledRows);

            return blockedPages;
        }

        private static List<UnpublishedPageUseRowModel> AddPathsAndOwners(IScope scope, List<UnpublishedPageUseRowModel> useRows, Dictionary<int, string?> pagePaths)
        {
            List<int> sortedOwnerIds = useRows
                .Select(x => x.OwnerId)
                .Distinct()
                .OrderBy(x => x)
                .ToList();

            var owners = new Dictionary<int, PageLinkOwnerRowModel>();
            foreach (int[] chunk in sortedOwnerIds.Chunk(_maxIdsPerQuery))
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("id AS Id, text AS Name, path AS Path, nodeObjectType AS ObjectType, trashed AS Trashed")
                    .From("umbracoNode")
                    .Where("id IN (@0)", chunk);

                List<PageLinkOwnerRowModel> ownerRows = scope.Database.Fetch<PageLinkOwnerRowModel>(sql);
                foreach (PageLinkOwnerRowModel ownerRow in ownerRows)
                {
                    owners[ownerRow.Id] = ownerRow;
                }
            }

            var completeRows = new List<UnpublishedPageUseRowModel>();
            foreach (UnpublishedPageUseRowModel row in useRows)
            {
                bool isUnpublishedPage = pagePaths.TryGetValue(row.PageId, out string? pagePath);
                PageLinkOwnerRowModel? owner = owners.GetValueOrDefault(row.OwnerId);
                if (isUnpublishedPage == false || owner == null)
                {
                    continue;
                }

                row.PagePath = pagePath;
                row.OwnerName = owner.Name;
                row.OwnerPath = owner.Path;
                row.OwnerObjectType = owner.ObjectType;
                row.OwnerTrashed = owner.Trashed;
                completeRows.Add(row);
            }

            return completeRows;
        }

        private static List<UnpublishedPageUseRowModel> GetLinkRows(IScope scope)
        {
            string linkTable = scope.SqlContext.SqlSyntax.GetQuotedTableName(PageLinkTableModel.TableName);

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("pl.pageId AS PageId, pl.ownerId AS OwnerId")
                .From($"{linkTable} pl")
                .InnerJoin("umbracoDocument d").On("d.nodeId = pl.pageId")
                .Where("d.published = 0");

            List<UnpublishedPageUseRowModel> linkRows = scope.Database.Fetch<UnpublishedPageUseRowModel>(sql);

            return linkRows;
        }

        private List<UnpublishedPageUseRowModel> GetChangedLinkRows(IScope scope, PageReferenceFinder finder, DateTime changedSinceUtc, CancellationToken cancellationToken)
        {
            var linkRows = new List<UnpublishedPageUseRowModel>();

            HashSet<(int PageId, int OwnerId)> links = _pageLinkReader.FindLinks(scope, finder, changedSinceUtc, cancellationToken);
            foreach ((int pageId, int ownerId) in links)
            {
                linkRows.Add(new UnpublishedPageUseRowModel { PageId = pageId, OwnerId = ownerId });
            }

            return linkRows;
        }

        private static HashSet<int> GetUnpublishedAncestorIds(IScope scope, List<PagePathRowModel> pages)
        {
            var ancestorIds = new HashSet<int>();
            foreach (PagePathRowModel page in pages)
            {
                foreach (int pathId in ParsePathIds(page.Path))
                {
                    bool isAncestor = pathId != page.Id && pathId != _rootId;
                    if (isAncestor)
                    {
                        ancestorIds.Add(pathId);
                    }
                }
            }

            HashSet<int> unpublishedAncestorIds = GetUnpublishedPageIds(scope, ancestorIds);

            return unpublishedAncestorIds;
        }

        private static HashSet<int> GetUnpublishedPageIds(IScope scope, HashSet<int> pageIds)
        {
            var unpublishedPageIds = new HashSet<int>();

            List<int> sortedPageIds = pageIds
                .OrderBy(x => x)
                .ToList();

            foreach (int[] chunk in sortedPageIds.Chunk(_maxIdsPerQuery))
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("nodeId")
                    .From("umbracoDocument")
                    .Where("published = 0")
                    .Where("nodeId IN (@0)", chunk);

                List<int> ids = scope.Database.Fetch<int>(sql);
                unpublishedPageIds.UnionWith(ids);
            }

            return unpublishedPageIds;
        }

        private BrowsePermissionsModel GetBrowsePermissions(IUser user)
        {
            var browsePermissions = new BrowsePermissionsModel();

            var granularPageKeys = new HashSet<Guid>();
            foreach (IReadOnlyUserGroup group in user.Groups)
            {
                foreach (DocumentGranularPermission permission in group.GranularPermissions.OfType<DocumentGranularPermission>())
                {
                    granularPageKeys.Add(permission.Key);
                }
            }

            if (granularPageKeys.Count == 0)
            {
                browsePermissions.IsSameForAllPages = true;
                browsePermissions.CanBrowseAllPages = user.Groups.Any(x => x.Permissions.Contains(_browsePermission));
                return browsePermissions;
            }

            var pageIdsByKey = new Dictionary<Guid, int>();
            foreach (Guid key in granularPageKeys)
            {
                Attempt<int> idAttempt = _entityService.GetId(key, UmbracoObjectTypes.Document);
                if (idAttempt.Success)
                {
                    pageIdsByKey[key] = idAttempt.Result;
                }
            }

            foreach (IReadOnlyUserGroup group in user.Groups)
            {
                var groupPermissions = new GroupBrowsePermissionsModel
                {
                    CanBrowseByDefault = group.Permissions.Contains(_browsePermission)
                };

                List<IGrouping<Guid, DocumentGranularPermission>> permissionsByPage = group.GranularPermissions
                    .OfType<DocumentGranularPermission>()
                    .GroupBy(x => x.Key)
                    .ToList();

                foreach (IGrouping<Guid, DocumentGranularPermission> pagePermissions in permissionsByPage)
                {
                    bool hasPageId = pageIdsByKey.TryGetValue(pagePermissions.Key, out int pageId);
                    if (hasPageId == false)
                    {
                        continue;
                    }

                    bool canBrowsePage = pagePermissions.Any(x => x.Permission == _browsePermission);
                    groupPermissions.CanBrowseByPage[pageId] = canBrowsePage;
                }

                browsePermissions.Groups.Add(groupPermissions);
            }

            return browsePermissions;
        }

        private static bool CanBrowse(BrowsePermissionsModel browsePermissions, string? path)
        {
            if (browsePermissions.IsSameForAllPages)
            {
                return browsePermissions.CanBrowseAllPages;
            }

            List<int> pathIdsDeepestFirst = ParsePathIdsDeepestFirst(path);

            foreach (GroupBrowsePermissionsModel group in browsePermissions.Groups)
            {
                bool canBrowse = group.CanBrowseByDefault;
                foreach (int pathId in pathIdsDeepestFirst)
                {
                    bool hasPagePermissions = group.CanBrowseByPage.TryGetValue(pathId, out bool canBrowsePage);
                    if (hasPagePermissions)
                    {
                        canBrowse = canBrowsePage;
                        break;
                    }
                }

                if (canBrowse)
                {
                    return true;
                }
            }

            return false;
        }

        private static HashSet<int> ParsePathIds(string? path)
        {
            var ids = new HashSet<int>();
            if (string.IsNullOrEmpty(path))
            {
                return ids;
            }

            foreach (string part in path.Split(','))
            {
                if (int.TryParse(part, out int id))
                {
                    ids.Add(id);
                }
            }

            return ids;
        }

        private static List<int> ParsePathIdsDeepestFirst(string? path)
        {
            var ids = new List<int>();
            if (string.IsNullOrEmpty(path))
            {
                return ids;
            }

            foreach (string part in path.Split(','))
            {
                if (int.TryParse(part, out int id))
                {
                    ids.Add(id);
                }
            }

            ids.Reverse();

            return ids;
        }

        private static Dictionary<int, UnpublishedPageDetailsRowModel> GetDetails(IScope scope, List<int> pageIds)
        {
            var details = new Dictionary<int, UnpublishedPageDetailsRowModel>();
            if (pageIds.Count == 0)
            {
                return details;
            }

            string current = scope.SqlContext.SqlSyntax.GetQuotedColumnName("current");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("n.id AS Id, n.uniqueId AS UniqueId, n.text AS Name, n.createDate AS CreateDate, n.nodeUser AS NodeUser, ct.icon AS Icon, tn.text AS TypeName, cv.versionDate AS LastEditDate, cv.userId AS LastEditUserId")
                .From("umbracoNode n")
                .InnerJoin("umbracoContent c").On("c.nodeId = n.id")
                .InnerJoin("cmsContentType ct").On("ct.nodeId = c.contentTypeId")
                .InnerJoin("umbracoNode tn").On("tn.id = ct.nodeId")
                .LeftJoin("umbracoContentVersion cv").On($"cv.nodeId = n.id AND cv.{current} = 1")
                .Where("n.id IN (@0)", pageIds);

            List<UnpublishedPageDetailsRowModel> rows = scope.Database.Fetch<UnpublishedPageDetailsRowModel>(sql);
            foreach (UnpublishedPageDetailsRowModel row in rows)
            {
                details[row.Id] = row;
            }

            return details;
        }

        private static Dictionary<int, UnpublishedPageAuditRowModel> GetLastUnpublishes(IScope scope, List<int> pageIds)
        {
            var lastUnpublishes = new Dictionary<int, UnpublishedPageAuditRowModel>();
            if (pageIds.Count == 0)
            {
                return lastUnpublishes;
            }

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("NodeId, userId AS UserId, Datestamp")
                .From("umbracoLog")
                .Where("NodeId IN (@0)", pageIds)
                .Where("entityType = @0", _documentEntityType)
                .Where("logHeader = @0", _unpublishAuditType)
                .OrderBy("id DESC");

            List<UnpublishedPageAuditRowModel> rows = scope.Database.Fetch<UnpublishedPageAuditRowModel>(sql);
            foreach (UnpublishedPageAuditRowModel row in rows)
            {
                if (lastUnpublishes.ContainsKey(row.NodeId) == false)
                {
                    lastUnpublishes[row.NodeId] = row;
                }
            }

            return lastUnpublishes;
        }

        private static Dictionary<int, UnpublishedPagePublishRowModel> GetLastPublishes(IScope scope, List<int> pageIds)
        {
            var lastPublishes = new Dictionary<int, UnpublishedPagePublishRowModel>();
            if (pageIds.Count == 0)
            {
                return lastPublishes;
            }

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("cv.nodeId AS NodeId, cv.userId AS UserId, cv.versionDate AS VersionDate")
                .From("umbracoContentVersion cv")
                .InnerJoin("umbracoDocumentVersion dv").On("dv.id = cv.id")
                .Where("dv.published = 1")
                .Where("cv.nodeId IN (@0)", pageIds)
                .OrderBy("cv.versionDate DESC");

            List<UnpublishedPagePublishRowModel> rows = scope.Database.Fetch<UnpublishedPagePublishRowModel>(sql);
            foreach (UnpublishedPagePublishRowModel row in rows)
            {
                if (lastPublishes.ContainsKey(row.NodeId) == false)
                {
                    lastPublishes[row.NodeId] = row;
                }
            }

            return lastPublishes;
        }

        private static List<DocumentTypeOptionRowModel> GetDocumentTypeRows(IScope scope, IEnumerable<int> typeIds)
        {
            var typeRows = new List<DocumentTypeOptionRowModel>();

            List<int> sortedTypeIds = typeIds
                .OrderBy(x => x)
                .ToList();

            foreach (int[] chunk in sortedTypeIds.Chunk(_maxIdsPerQuery))
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("n.id AS Id, n.text AS Name, ct.alias AS Alias")
                    .From("umbracoNode n")
                    .InnerJoin("cmsContentType ct").On("ct.nodeId = n.id")
                    .Where("n.id IN (@0)", chunk);

                List<DocumentTypeOptionRowModel> rows = scope.Database.Fetch<DocumentTypeOptionRowModel>(sql);
                typeRows.AddRange(rows);
            }

            return typeRows;
        }

        private static List<UnpublishedPageItemRowModel> GetPageItems(IScope scope, Guid[] keys)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("n.id AS Id, n.uniqueId AS UniqueId, n.text AS Name, n.path AS Path, n.trashed AS Trashed, d.published AS Published, ct.alias AS ContentTypeAlias")
                .From("umbracoNode n")
                .InnerJoin("umbracoDocument d").On("d.nodeId = n.id")
                .InnerJoin("umbracoContent c").On("c.nodeId = n.id")
                .InnerJoin("cmsContentType ct").On("ct.nodeId = c.contentTypeId")
                .Where("n.nodeObjectType = @0", _documentObjectType)
                .Where("n.uniqueId IN (@0)", keys);

            List<UnpublishedPageItemRowModel> pages = scope.Database.Fetch<UnpublishedPageItemRowModel>(sql);

            return pages;
        }

        private static UnpublishedPageUsesItemResponseModel BuildUsesItem(
            UnpublishedPageItemRowModel page,
            IEnumerable<UnpublishedPageUseRowModel> useRows,
            IEnumerable<(string Source, UnpublishedPageUseKind Kind)> sources,
            PagesBelowModel pagesBelow)
        {
            var uses = new List<UnpublishedPageUseResponseModel>();
            var seenOwnerIds = new HashSet<int>();
            string pathBelowPage = page.Path + ",";

            foreach (UnpublishedPageUseRowModel useRow in useRows)
            {
                bool isOwnerMovedWithPage = useRow.OwnerId == page.Id
                    || (useRow.OwnerPath ?? string.Empty).StartsWith(pathBelowPage, StringComparison.Ordinal);

                if (isOwnerMovedWithPage)
                {
                    continue;
                }

                bool isNewOwner = seenOwnerIds.Add(useRow.OwnerId);
                if (isNewOwner == false)
                {
                    continue;
                }

                var use = new UnpublishedPageUseResponseModel
                {
                    Kind = GetUseKind(useRow.OwnerObjectType),
                    Name = useRow.OwnerName ?? useRow.OwnerId.ToString(),
                    IsTrashed = useRow.OwnerTrashed
                };

                uses.Add(use);
            }

            foreach ((string source, UnpublishedPageUseKind kind) in sources)
            {
                uses.Add(new UnpublishedPageUseResponseModel { Kind = kind, Name = source });
            }

            List<UnpublishedPageUseResponseModel> sortedUses = uses
                .OrderBy(x => x.IsTrashed)
                .ThenBy(x => x.Kind)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToList();

            var item = new UnpublishedPageUsesItemResponseModel
            {
                Id = page.UniqueId,
                Name = page.Name ?? string.Empty,
                TotalUses = sortedUses.Count,
                PagesBelow = pagesBelow.Total,
                PublishedPagesBelow = pagesBelow.Published,
                Uses = sortedUses
                    .Take(_maxUsesPerItem)
                    .ToList()
            };

            return item;
        }

        private static UnpublishedPageUseKind GetUseKind(Guid? objectType)
        {
            if (objectType == UmbracoConstants.ObjectTypes.Document)
            {
                return UnpublishedPageUseKind.Document;
            }

            if (objectType == UmbracoConstants.ObjectTypes.DocumentBlueprint)
            {
                return UnpublishedPageUseKind.DocumentBlueprint;
            }

            if (objectType == UmbracoConstants.ObjectTypes.Media)
            {
                return UnpublishedPageUseKind.Media;
            }

            if (objectType == UmbracoConstants.ObjectTypes.Member)
            {
                return UnpublishedPageUseKind.Member;
            }

            return UnpublishedPageUseKind.Other;
        }

        private List<PageUserOptionResponseModel> GetUserOptions(Dictionary<int, int> counts)
        {
            var options = new List<PageUserOptionResponseModel>();
            if (counts.Count == 0)
            {
                return options;
            }

            var foundUserIds = new HashSet<int>();
            IEnumerable<IUser> users = _userService.GetUsersById(counts.Keys.ToArray());
            foreach (IUser user in users)
            {
                var option = new PageUserOptionResponseModel
                {
                    Id = user.Id,
                    Name = user.Name ?? user.Username,
                    Email = user.Email,
                    Count = counts[user.Id]
                };

                options.Add(option);
                foundUserIds.Add(user.Id);
            }

            foreach (int userId in counts.Keys)
            {
                if (foundUserIds.Contains(userId) == false)
                {
                    options.Add(new PageUserOptionResponseModel { Id = userId, Name = userId.ToString(), Count = counts[userId] });
                }
            }

            List<PageUserOptionResponseModel> sortedOptions = options
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToList();

            return sortedOptions;
        }

        private List<string>? GetStartNodePaths(IUser user)
        {
            var noAccess = new List<string>();

            int[]? startNodeIds = user.CalculateContentStartNodeIds(_entityService, _appCaches);
            if (startNodeIds == null || startNodeIds.Length == 0)
            {
                return noAccess;
            }

            if (startNodeIds.Contains(_rootId))
            {
                return null;
            }

            string[]? paths = user.GetContentStartNodePaths(_entityService, _appCaches);
            if (paths == null)
            {
                return noAccess;
            }

            List<string> startNodePaths = paths.ToList();

            return startNodePaths;
        }

        private Dictionary<int, string> GetUserNames(IEnumerable<int> userIds)
        {
            int[] ids = userIds
                .Distinct()
                .ToArray();

            var userNames = new Dictionary<int, string>();
            if (ids.Length == 0)
            {
                return userNames;
            }

            IEnumerable<IUser> users = _userService.GetUsersById(ids);
            foreach (IUser user in users)
            {
                userNames[user.Id] = user.Name ?? user.Username;
            }

            return userNames;
        }

        private static DateTimeOffset AsUtc(DateTime value)
        {
            DateTime utcValue = value.Kind switch
            {
                DateTimeKind.Utc => value,
                DateTimeKind.Local => value.ToUniversalTime(),
                _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
            };

            var offset = new DateTimeOffset(utcValue);

            return offset;
        }
    }
}
