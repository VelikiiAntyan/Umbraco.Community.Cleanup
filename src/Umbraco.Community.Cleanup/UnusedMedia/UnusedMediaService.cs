using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using NPoco;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Cache;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Media;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Persistence.SqlSyntax;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Actions;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnusedMedia.Models;
using Umbraco.Extensions;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.UnusedMedia
{
    public interface IUnusedMediaService
    {
        UnusedMediaPageResponseModel GetPage(UnusedMediaFilterModel filter, UnusedMediaOrderBy orderBy, bool orderDescending, int skip, int take);

        UnusedMediaFilterOptionsResponseModel GetFilterOptions(UnusedMediaFilterModel filter);

        AnalysisTotalsModel GetTotalsForAllUsers(UnusedMediaFilterModel filter, int runId);

        bool CanSeeAllMedia();

        MediaUsesResponseModel GetUses(List<Guid> ids, ISet<Guid> allowedIds, CancellationToken cancellationToken);

        Task<List<DeleteUnusedMediaResultModel>> Delete(List<Guid> ids, ISet<Guid> allowedIds, Guid userKey, CancellationToken cancellationToken);
    }

    public class UnusedMediaService : IUnusedMediaService
    {
        private const int _rootId = UmbracoConstants.System.Root;
        private const int _thumbnailSize = 96;
        private const int _previewSize = 640;
        private const int _maxUsesPerItem = 10;
        private const int _maxParametersPerQuery = 2000;
        private const int _maxFolderOptions = 1000;
        private const string _vectorGraphicsExtension = "svg";
        private const string _relateParentOnDeleteAlias = UmbracoConstants.Conventions.RelationTypes.RelateParentMediaFolderOnDeleteAlias;

        private static readonly TimeSpan _changedSinceMargin = TimeSpan.FromHours(1);

        private readonly IScopeProvider _scopeProvider;
        private readonly IMediaUsageAnalysisService _mediaUsageAnalysisService;
        private readonly IMediaUsageReader _mediaUsageReader;
        private readonly IMediaEditingService _mediaEditingService;
        private readonly IUserService _userService;
        private readonly IEntityService _entityService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
        private readonly IImageUrlGenerator _imageUrlGenerator;
        private readonly IOptionsMonitor<ContentSettings> _contentSettings;
        private readonly AppCaches _appCaches;
        private readonly IActionLogger _actionLogger;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly ILogger<UnusedMediaService> _logger;

        public UnusedMediaService(
            IScopeProvider scopeProvider,
            IMediaUsageAnalysisService mediaUsageAnalysisService,
            IMediaUsageReader mediaUsageReader,
            IMediaEditingService mediaEditingService,
            IUserService userService,
            IEntityService entityService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
            IImageUrlGenerator imageUrlGenerator,
            IOptionsMonitor<ContentSettings> contentSettings,
            AppCaches appCaches,
            IActionLogger actionLogger,
            IAnalysisHistoryService analysisHistoryService,
            ILogger<UnusedMediaService> logger)
        {
            _scopeProvider = scopeProvider;
            _mediaUsageAnalysisService = mediaUsageAnalysisService;
            _mediaUsageReader = mediaUsageReader;
            _mediaEditingService = mediaEditingService;
            _userService = userService;
            _entityService = entityService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
            _imageUrlGenerator = imageUrlGenerator;
            _contentSettings = contentSettings;
            _appCaches = appCaches;
            _actionLogger = actionLogger;
            _analysisHistoryService = analysisHistoryService;
            _logger = logger;
        }

        public UnusedMediaPageResponseModel GetPage(UnusedMediaFilterModel filter, UnusedMediaOrderBy orderBy, bool orderDescending, int skip, int take)
        {
            var page = new UnusedMediaPageResponseModel();

            MediaUsageAnalysisModel? lastAnalysis = _mediaUsageAnalysisService.GetLastAnalysis();
            if (lastAnalysis == null)
            {
                return page;
            }

            List<string>? startNodePaths = GetStartNodePaths();
            if (startNodePaths != null && startNodePaths.Count == 0)
            {
                return page;
            }

            List<MediaCandidateRowModel> rows;
            Dictionary<int, MediaDetailsRowModel> details;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                MediaTotalsRowModel totals = ReadTotals(scope, filter, startNodePaths, lastAnalysis.RunId);
                page.Total = totals.Total;
                page.TotalFileSize = totals.TotalFileSize ?? 0;

                string select = "n.id AS Id, n.uniqueId AS UniqueId, n.text AS Name, n.createDate AS CreateDate, n.nodeUser AS NodeUser, mc.usedOnlyByTrashedItems AS UsedOnlyByTrashedItems, mc.fileType AS FileType, mc.fileSize AS FileSize";
                Sql<ISqlContext> pageSql = BuildCandidateSql(scope, select, filter, startNodePaths, lastAnalysis.RunId);
                pageSql = AddOrderBy(pageSql, orderBy, orderDescending);

                rows = scope.Database.SkipTake<MediaCandidateRowModel>(skip, take, pageSql);

                List<int> pageIds = rows
                    .Select(x => x.Id)
                    .ToList();

                details = GetDetails(scope, pageIds);
            }

            List<int> userIds = rows
                .Where(x => x.NodeUser != null)
                .Select(x => x.NodeUser!.Value)
                .ToList();

            Dictionary<int, IUser> users = GetUsers(userIds);

            foreach (MediaCandidateRowModel row in rows)
            {
                MediaDetailsRowModel? rowDetails = details.GetValueOrDefault(row.Id);
                string? path = rowDetails?.Path;

                var item = new UnusedMediaItemResponseModel
                {
                    Id = row.UniqueId,
                    Name = row.Name ?? string.Empty,
                    Icon = rowDetails?.Icon,
                    FileUrl = path,
                    ThumbnailUrl = GetImageUrl(path, _thumbnailSize),
                    PreviewUrl = GetImageUrl(path, _previewSize),
                    CreateDate = AsUtc(row.CreateDate),
                    FileType = row.FileType ?? string.Empty,
                    FileSize = row.FileSize,
                    UsedOnlyByTrashedItems = row.UsedOnlyByTrashedItems
                };

                if (row.NodeUser != null)
                {
                    IUser? creator = users.GetValueOrDefault(row.NodeUser.Value);
                    if (creator != null)
                    {
                        item.CreatorName = creator.Name ?? creator.Username;
                    }
                }

                page.Items.Add(item);
            }

            return page;
        }

        public UnusedMediaFilterOptionsResponseModel GetFilterOptions(UnusedMediaFilterModel filter)
        {
            var options = new UnusedMediaFilterOptionsResponseModel();

            MediaUsageAnalysisModel? lastAnalysis = _mediaUsageAnalysisService.GetLastAnalysis();
            if (lastAnalysis == null)
            {
                return options;
            }

            List<string>? startNodePaths = GetStartNodePaths();
            if (startNodePaths != null && startNodePaths.Count == 0)
            {
                return options;
            }

            List<MediaOptionRowModel> rows;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Sql<ISqlContext> sql = BuildOptionsSql(scope, filter, startNodePaths, lastAnalysis.RunId);
                rows = scope.Database.Fetch<MediaOptionRowModel>(sql);
            }

            var folderIdsByParentId = new Dictionary<int, List<int>>();
            var folderCounts = new Dictionary<int, int>();
            var fileTypeCounts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            var creatorCounts = new Dictionary<int, int>();
            foreach (MediaOptionRowModel row in rows)
            {
                List<int>? folderIds = folderIdsByParentId.GetValueOrDefault(row.ParentId);
                if (folderIds == null)
                {
                    folderIds = GetFolderIds(row);
                    folderIdsByParentId[row.ParentId] = folderIds;
                }

                string fileType = row.FileType ?? string.Empty;
                bool isFolder = filter.FolderId == null || folderIds.Contains(filter.FolderId.Value);
                bool isFileType = string.IsNullOrEmpty(filter.FileType) || string.Equals(fileType, filter.FileType, StringComparison.OrdinalIgnoreCase);
                bool isCreator = filter.AddedById == null || row.NodeUser == filter.AddedById;

                foreach (int folderId in folderIds)
                {
                    folderCounts.TryAdd(folderId, 0);
                    if (isFileType && isCreator)
                    {
                        folderCounts[folderId] += row.Total;
                    }
                }

                fileTypeCounts.TryAdd(fileType, 0);
                if (isFolder && isCreator)
                {
                    fileTypeCounts[fileType] += row.Total;
                }

                if (row.NodeUser == null)
                {
                    continue;
                }

                creatorCounts.TryAdd(row.NodeUser.Value, 0);
                if (isFolder && isFileType)
                {
                    creatorCounts[row.NodeUser.Value] += row.Total;
                }
            }

            options.Folders = GetFolderOptions(folderCounts, folderIdsByParentId.Values, filter.FolderId);
            options.HasMoreFolders = options.Folders.Count < folderCounts.Count;
            options.FileTypes = fileTypeCounts
                .Select(x => new MediaFileTypeOptionResponseModel { Name = x.Key, Count = x.Value })
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToList();
            options.AddedBy = GetAddedByOptions(creatorCounts);

            return options;
        }

        public AnalysisTotalsModel GetTotalsForAllUsers(UnusedMediaFilterModel filter, int runId)
        {
            MediaTotalsRowModel row;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                row = ReadTotals(scope, filter, null, runId);
            }

            var totals = new AnalysisTotalsModel
            {
                ItemCount = row.Total,
                TotalFileSize = row.TotalFileSize ?? 0
            };

            return totals;
        }

        public bool CanSeeAllMedia()
        {
            List<string>? startNodePaths = GetStartNodePaths();
            bool canSeeAllMedia = startNodePaths == null;

            return canSeeAllMedia;
        }

        public MediaUsesResponseModel GetUses(List<Guid> ids, ISet<Guid> allowedIds, CancellationToken cancellationToken)
        {
            var response = new MediaUsesResponseModel
            {
                Items = CheckItems(ids, allowedIds, cancellationToken)
            };

            return response;
        }

        public async Task<List<DeleteUnusedMediaResultModel>> Delete(List<Guid> ids, ISet<Guid> allowedIds, Guid userKey, CancellationToken cancellationToken)
        {
            var results = new List<DeleteUnusedMediaResultModel>();

            List<MediaUsesItemResponseModel> items = CheckItems(ids, allowedIds, cancellationToken);
            foreach (MediaUsesItemResponseModel item in items)
            {
                if (item.Status != MediaUsesStatus.CanMove)
                {
                    var notMovedResult = new DeleteUnusedMediaResultModel
                    {
                        Id = item.Id,
                        Name = item.Name,
                        Status = GetDeleteStatus(item.Status)
                    };

                    results.Add(notMovedResult);
                    continue;
                }

                DeleteUnusedMediaResultModel result = await MoveToRecycleBin(item, userKey);
                results.Add(result);
            }

            int movedCount = results.Count(x => x.Status == DeleteUnusedMediaStatus.MovedToRecycleBin);
            _actionLogger.LogResult("Unused media", ActionLogger.Moved, movedCount, results.Count);
            _analysisHistoryService.AddRemovedItems(MediaUsageAnalysisService.AnalysisName, movedCount);

            List<Guid> refusedIds = results
                .Where(x => x.Status == DeleteUnusedMediaStatus.MoveRefused)
                .Select(x => x.Id)
                .ToList();

            if (refusedIds.Count == 0)
            {
                return results;
            }

            HashSet<Guid> referencedByActiveItemIds = GetIdsReferencedByActiveItems(refusedIds);
            foreach (DeleteUnusedMediaResultModel result in results)
            {
                bool isReferencedOnlyByTrashedItems = result.Status == DeleteUnusedMediaStatus.MoveRefused
                    && referencedByActiveItemIds.Contains(result.Id) == false;

                if (isReferencedOnlyByTrashedItems)
                {
                    result.Status = DeleteUnusedMediaStatus.ReferencedByTrashedItem;
                }
            }

            return results;
        }

        private async Task<DeleteUnusedMediaResultModel> MoveToRecycleBin(MediaUsesItemResponseModel item, Guid userKey)
        {
            var result = new DeleteUnusedMediaResultModel
            {
                Id = item.Id,
                Name = item.Name
            };

            try
            {
                Attempt<IMedia?, ContentEditingOperationStatus> attempt = await _mediaEditingService.MoveToRecycleBinAsync(item.Id, userKey);
                result.Status = GetMoveStatus(attempt);
                if (attempt.Success == false)
                {
                    _logger.LogWarning("Umbraco did not move the media item {name} ({id}) to the recycle bin: {reason}", item.Name, item.Id, attempt.Status);
                }

                if (result.Status == DeleteUnusedMediaStatus.Failed)
                {
                    result.Message = attempt.Status.ToString();
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "The media item {id} could not be moved to the recycle bin", item.Id);
                result.Status = DeleteUnusedMediaStatus.Failed;
            }

            return result;
        }

        private List<MediaUsesItemResponseModel> CheckItems(List<Guid> ids, ISet<Guid> allowedIds, CancellationToken cancellationToken)
        {
            var items = new List<MediaUsesItemResponseModel>();
            if (ids.Count == 0)
            {
                return items;
            }

            MediaUsageAnalysisModel? lastAnalysis = _mediaUsageAnalysisService.GetLastAnalysis();
            int runId = lastAnalysis?.RunId ?? 0;

            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Dictionary<Guid, MediaCheckRowModel> rows = ReadCheckRows(scope, ids, runId);

                var listedRows = new List<MediaCheckRowModel>();
                foreach (Guid id in ids)
                {
                    MediaCheckRowModel? row = rows.GetValueOrDefault(id);
                    var item = new MediaUsesItemResponseModel
                    {
                        Id = id,
                        Name = row?.Name,
                        Status = MediaUsesStatus.CanMove
                    };

                    items.Add(item);

                    if (row == null)
                    {
                        item.Status = MediaUsesStatus.NotFound;
                        continue;
                    }

                    if (allowedIds.Contains(id) == false)
                    {
                        item.Status = MediaUsesStatus.NotAllowed;
                        continue;
                    }

                    bool isFolder = string.Equals(row.ContentTypeAlias, UmbracoConstants.Conventions.MediaTypes.Folder, StringComparison.OrdinalIgnoreCase);
                    bool isListed = lastAnalysis != null && row.CandidateId != null && row.Trashed == false && isFolder == false;
                    if (isListed == false)
                    {
                        item.Status = MediaUsesStatus.NotListed;
                        continue;
                    }

                    if (row.ChildCount > 0)
                    {
                        item.Status = MediaUsesStatus.HasItemsBelow;
                        continue;
                    }

                    listedRows.Add(row);
                }

                if (lastAnalysis != null && listedRows.Count > 0)
                {
                    AddUses(scope, items, listedRows, lastAnalysis, cancellationToken);
                }
            }

            return items;
        }

        private static Dictionary<Guid, MediaCheckRowModel> ReadCheckRows(IScope scope, List<Guid> ids, int runId)
        {
            var rows = new Dictionary<Guid, MediaCheckRowModel>();

            string candidateTable = scope.SqlContext.SqlSyntax.GetQuotedTableName(MediaCandidateTableModel.TableName);

            Guid[][] chunks = ids
                .Chunk(_maxParametersPerQuery)
                .ToArray();

            foreach (Guid[] chunk in chunks)
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("n.id AS Id, n.uniqueId AS UniqueId, n.text AS Name, n.trashed AS Trashed, ct.alias AS ContentTypeAlias, mc.mediaId AS CandidateId, (SELECT COUNT(*) FROM umbracoNode ch WHERE ch.parentId = n.id) AS ChildCount")
                    .From("umbracoNode n")
                    .InnerJoin("umbracoContent c").On("c.nodeId = n.id")
                    .InnerJoin("cmsContentType ct").On("ct.nodeId = c.contentTypeId")
                    .LeftJoin($"{candidateTable} mc").On("mc.mediaId = n.id AND mc.runId = @0", runId)
                    .Where("n.nodeObjectType = @0", UmbracoConstants.ObjectTypes.Media)
                    .Where("n.uniqueId IN (@0)", chunk);

                List<MediaCheckRowModel> chunkRows = scope.Database.Fetch<MediaCheckRowModel>(sql);
                foreach (MediaCheckRowModel row in chunkRows)
                {
                    rows[row.UniqueId] = row;
                }
            }

            return rows;
        }

        private void AddUses(IScope scope, List<MediaUsesItemResponseModel> items, List<MediaCheckRowModel> listedRows, MediaUsageAnalysisModel lastAnalysis, CancellationToken cancellationToken)
        {
            bool isMoveBlockedWhenReferenced = _contentSettings.CurrentValue.DisableDeleteWhenReferenced;
            DateTime changedSinceUtc = lastAnalysis.StartedUtc - _changedSinceMargin;

            List<int> mediaIds = listedRows
                .Select(x => x.Id)
                .ToList();

            var useRows = new List<MediaUseRowModel>();
            var moveBlockedIds = new HashSet<int>();

            List<MediaRelationUseRowModel> relationRows = ReadRelationRows(scope, mediaIds);
            foreach (MediaRelationUseRowModel relationRow in relationRows)
            {
                if (relationRow.IsDependency)
                {
                    useRows.Add(relationRow);
                }

                bool isParentOnDeleteRelation = string.Equals(relationRow.RelationTypeAlias, _relateParentOnDeleteAlias, StringComparison.OrdinalIgnoreCase);
                if (isMoveBlockedWhenReferenced && isParentOnDeleteRelation == false)
                {
                    moveBlockedIds.Add(relationRow.MediaId);
                }
            }

            useRows.AddRange(ReadUsageRows(scope, mediaIds, lastAnalysis.RunId));

            MediaReferenceFinder finder = _mediaUsageReader.CreateFinder(scope, mediaIds);
            HashSet<(int MediaId, int OwnerId)> changedUses = _mediaUsageReader.FindValueUses(scope, finder, changedSinceUtc, cancellationToken);

            var listedIds = new HashSet<int>(mediaIds);
            List<(int MediaId, int OwnerId)> listedChangedUses = changedUses
                .Where(x => listedIds.Contains(x.MediaId))
                .ToList();

            List<int> changedOwnerIds = listedChangedUses
                .Select(x => x.OwnerId)
                .Distinct()
                .ToList();

            Dictionary<int, MediaUseRowModel> owners = GetOwners(scope, changedOwnerIds);
            foreach ((int mediaId, int ownerId) in listedChangedUses)
            {
                MediaUseRowModel? owner = owners.GetValueOrDefault(ownerId);
                if (owner == null)
                {
                    continue;
                }

                var useRow = new MediaUseRowModel
                {
                    MediaId = mediaId,
                    OwnerId = ownerId,
                    OwnerName = owner.OwnerName,
                    OwnerObjectType = owner.OwnerObjectType,
                    OwnerTrashed = owner.OwnerTrashed
                };

                useRows.Add(useRow);
            }

            HashSet<(int MediaId, string Source)> sourceUses = _mediaUsageReader.FindExtraSourceUses(scope, finder, cancellationToken);
            foreach ((int mediaId, string source) in sourceUses)
            {
                if (listedIds.Contains(mediaId))
                {
                    useRows.Add(new MediaUseRowModel { MediaId = mediaId, Source = source });
                }
            }

            HashSet<(int MediaId, string Source, MediaUseKind Kind)> codeUses = _mediaUsageReader.FindCodeUses(finder, cancellationToken);
            foreach ((int mediaId, string source, MediaUseKind kind) in codeUses)
            {
                if (listedIds.Contains(mediaId))
                {
                    useRows.Add(new MediaUseRowModel { MediaId = mediaId, Source = source, SourceKind = kind });
                }
            }

            ILookup<int, MediaUseRowModel> useRowsByMediaId = useRows.ToLookup(x => x.MediaId);
            Dictionary<Guid, MediaUsesItemResponseModel> itemsById = items.ToDictionary(x => x.Id);

            foreach (MediaCheckRowModel listedRow in listedRows)
            {
                MediaUsesItemResponseModel item = itemsById[listedRow.UniqueId];
                bool isMoveBlocked = moveBlockedIds.Contains(listedRow.Id);
                FillUses(item, useRowsByMediaId[listedRow.Id], isMoveBlocked);
            }
        }

        private static List<MediaRelationUseRowModel> ReadRelationRows(IScope scope, List<int> mediaIds)
        {
            var rows = new List<MediaRelationUseRowModel>();

            int[][] chunks = mediaIds
                .Chunk(_maxParametersPerQuery)
                .ToArray();

            foreach (int[] chunk in chunks)
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("r.childId AS MediaId, p.id AS OwnerId, p.text AS OwnerName, p.nodeObjectType AS OwnerObjectType, p.trashed AS OwnerTrashed, rt.isDependency AS IsDependency, rt.alias AS RelationTypeAlias")
                    .From("umbracoRelation r")
                    .InnerJoin("umbracoRelationType rt").On("rt.id = r.relType")
                    .InnerJoin("umbracoNode p").On("p.id = r.parentId")
                    .Where("r.childId IN (@0)", chunk);

                rows.AddRange(scope.Database.Fetch<MediaRelationUseRowModel>(sql));
            }

            return rows;
        }

        private static List<MediaUseRowModel> ReadUsageRows(IScope scope, List<int> mediaIds, int runId)
        {
            var rows = new List<MediaUseRowModel>();

            string usageTable = scope.SqlContext.SqlSyntax.GetQuotedTableName(MediaUsageTableModel.TableName);

            int[][] chunks = mediaIds
                .Chunk(_maxParametersPerQuery)
                .ToArray();

            foreach (int[] chunk in chunks)
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("mu.mediaId AS MediaId, o.id AS OwnerId, o.text AS OwnerName, o.nodeObjectType AS OwnerObjectType, o.trashed AS OwnerTrashed, mu.source AS Source")
                    .From($"{usageTable} mu")
                    .LeftJoin("umbracoNode o").On("o.id = mu.ownerId")
                    .Where("mu.runId = @0", runId)
                    .Where("mu.mediaId IN (@0)", chunk)
                    .Where("(mu.ownerId IS NULL OR o.id IS NOT NULL)");

                rows.AddRange(scope.Database.Fetch<MediaUseRowModel>(sql));
            }

            return rows;
        }

        private static DeleteUnusedMediaStatus GetDeleteStatus(MediaUsesStatus status)
        {
            DeleteUnusedMediaStatus deleteStatus = status switch
            {
                MediaUsesStatus.InUse => DeleteUnusedMediaStatus.InUse,
                MediaUsesStatus.NotListed => DeleteUnusedMediaStatus.NotListed,
                MediaUsesStatus.HasItemsBelow => DeleteUnusedMediaStatus.HasItemsBelow,
                MediaUsesStatus.NotFound => DeleteUnusedMediaStatus.NotFound,
                MediaUsesStatus.NotAllowed => DeleteUnusedMediaStatus.NotAllowed,
                _ => DeleteUnusedMediaStatus.Failed
            };

            return deleteStatus;
        }

        private static DeleteUnusedMediaStatus GetMoveStatus(Attempt<IMedia?, ContentEditingOperationStatus> attempt)
        {
            if (attempt.Success)
            {
                return DeleteUnusedMediaStatus.MovedToRecycleBin;
            }

            DeleteUnusedMediaStatus moveStatus = attempt.Status switch
            {
                ContentEditingOperationStatus.NotFound => DeleteUnusedMediaStatus.NotFound,
                ContentEditingOperationStatus.CannotMoveToRecycleBinWhenReferenced => DeleteUnusedMediaStatus.MoveRefused,
                ContentEditingOperationStatus.CannotDeleteWhenReferenced => DeleteUnusedMediaStatus.MoveRefused,
                _ => DeleteUnusedMediaStatus.Failed
            };

            return moveStatus;
        }

        private HashSet<Guid> GetIdsReferencedByActiveItems(List<Guid> mediaKeys)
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
                    .Where("n.uniqueId IN (@0)", mediaKeys);

                ids = scope.Database.Fetch<Guid>(sql);
            }

            var referencedIds = new HashSet<Guid>(ids);

            return referencedIds;
        }

        private static List<int> GetFolderIds(MediaOptionRowModel row)
        {
            if (row.ParentId == _rootId)
            {
                return new List<int> { _rootId };
            }

            string path = row.Path ?? string.Empty;
            List<int> folderIds = path
                .Split(',')
                .Skip(1)
                .SkipLast(1)
                .Select(int.Parse)
                .ToList();

            return folderIds;
        }

        private List<MediaFolderOptionResponseModel> GetFolderOptions(Dictionary<int, int> folderCounts, IEnumerable<List<int>> folderIdLists, int? selectedFolderId)
        {
            List<int> shownFolderIds = folderCounts
                .OrderByDescending(x => x.Value)
                .ThenBy(x => x.Key)
                .Take(_maxFolderOptions)
                .Select(x => x.Key)
                .ToList();

            bool isSelectedFolderMissing = selectedFolderId != null
                && folderCounts.ContainsKey(selectedFolderId.Value)
                && shownFolderIds.Contains(selectedFolderId.Value) == false;

            if (isSelectedFolderMissing)
            {
                shownFolderIds.Add(selectedFolderId!.Value);
            }

            var parentIds = new Dictionary<int, int>();
            foreach (List<int> folderIds in folderIdLists)
            {
                for (int i = 1; i < folderIds.Count; i++)
                {
                    parentIds[folderIds[i]] = folderIds[i - 1];
                }
            }

            var pathIdsByFolderId = new Dictionary<int, List<int>>();
            foreach (int folderId in shownFolderIds)
            {
                var pathIds = new List<int> { folderId };
                while (parentIds.TryGetValue(pathIds[0], out int parentId))
                {
                    pathIds.Insert(0, parentId);
                }

                pathIdsByFolderId[folderId] = pathIds;
            }

            List<int> namedFolderIds = pathIdsByFolderId.Values
                .SelectMany(x => x)
                .Distinct()
                .ToList();

            Dictionary<int, string> names = GetFolderNames(namedFolderIds);

            var folders = new List<MediaFolderOptionResponseModel>();
            foreach (int folderId in shownFolderIds)
            {
                string path = string.Empty;
                if (folderId != _rootId)
                {
                    IEnumerable<string> pathNames = pathIdsByFolderId[folderId].Select(x => names.GetValueOrDefault(x) ?? x.ToString());
                    path = string.Join(" / ", pathNames);
                }

                var folder = new MediaFolderOptionResponseModel
                {
                    Id = folderId,
                    Path = path,
                    Count = folderCounts[folderId]
                };

                folders.Add(folder);
            }

            List<MediaFolderOptionResponseModel> sortedFolders = folders
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Path, StringComparer.OrdinalIgnoreCase)
                .ToList();

            return sortedFolders;
        }

        private Dictionary<int, string> GetFolderNames(List<int> folderIds)
        {
            var names = new Dictionary<int, string>();
            int[][] chunks = folderIds
                .Chunk(_maxParametersPerQuery)
                .ToArray();

            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                foreach (int[] chunk in chunks)
                {
                    Sql<ISqlContext> sql = scope.SqlContext.Sql()
                        .Select("n.id AS Id, n.text AS Name")
                        .From("umbracoNode n")
                        .Where("n.id IN (@0)", chunk);

                    List<MediaFolderRowModel> rows = scope.Database.Fetch<MediaFolderRowModel>(sql);
                    foreach (MediaFolderRowModel row in rows)
                    {
                        names[row.Id] = row.Name ?? string.Empty;
                    }
                }
            }

            return names;
        }

        private List<AddedByOptionResponseModel> GetAddedByOptions(Dictionary<int, int> creatorCounts)
        {
            List<int> userIds = creatorCounts.Keys.ToList();
            Dictionary<int, IUser> users = GetUsers(userIds);

            var addedBy = new List<AddedByOptionResponseModel>();
            foreach (int userId in userIds)
            {
                var option = new AddedByOptionResponseModel
                {
                    Id = userId,
                    Name = userId.ToString(),
                    Count = creatorCounts[userId]
                };

                IUser? user = users.GetValueOrDefault(userId);
                if (user != null)
                {
                    option.Name = user.Name ?? user.Username;
                    option.Email = user.Email;
                }

                addedBy.Add(option);
            }

            List<AddedByOptionResponseModel> sortedAddedBy = addedBy
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToList();

            return sortedAddedBy;
        }

        private static MediaTotalsRowModel ReadTotals(IScope scope, UnusedMediaFilterModel filter, List<string>? startNodePaths, int runId)
        {
            Sql<ISqlContext> sql = BuildCandidateSql(scope, "COUNT(*) AS Total, SUM(mc.fileSize) AS TotalFileSize", filter, startNodePaths, runId);
            MediaTotalsRowModel totals = scope.Database.Single<MediaTotalsRowModel>(sql);

            return totals;
        }

        private static Sql<ISqlContext> BuildOptionsSql(IScope scope, UnusedMediaFilterModel filter, List<string>? startNodePaths, int runId)
        {
            var conditions = new List<string>();
            var parameters = new List<object>();
            if (filter.AddedFrom != null)
            {
                conditions.Add($"n.createDate >= @{parameters.Count}");
                parameters.Add(filter.AddedFrom.Value.UtcDateTime);
            }

            if (filter.AddedTo != null)
            {
                conditions.Add($"n.createDate < @{parameters.Count}");
                parameters.Add(filter.AddedTo.Value.UtcDateTime);
            }

            if (filter.HideUsedOnlyByTrashedItems)
            {
                conditions.Add($"mc.usedOnlyByTrashedItems = @{parameters.Count}");
                parameters.Add(false);
            }

            string total = "COUNT(*)";
            if (conditions.Count > 0)
            {
                string condition = string.Join(" AND ", conditions);
                total = $"SUM(CASE WHEN {condition} THEN 1 ELSE 0 END)";
            }

            Sql<ISqlContext> selectSql = scope.SqlContext.Sql()
                .Append($"SELECT n.parentId AS ParentId, n.nodeUser AS NodeUser, mc.fileType AS FileType, MIN(n.path) AS Path, {total} AS Total", parameters.ToArray());

            Sql<ISqlContext> sql = AddCandidateSource(scope, selectSql, startNodePaths, runId)
                .GroupBy("n.parentId, n.nodeUser, mc.fileType");

            return sql;
        }

        private static Sql<ISqlContext> BuildCandidateSql(IScope scope, string select, UnusedMediaFilterModel filter, List<string>? startNodePaths, int runId)
        {
            Sql<ISqlContext> selectSql = scope.SqlContext.Sql().Select(select);
            Sql<ISqlContext> sql = AddCandidateSource(scope, selectSql, startNodePaths, runId);

            if (filter.AddedFrom != null)
            {
                sql = sql.Where("n.createDate >= @0", filter.AddedFrom.Value.UtcDateTime);
            }

            if (filter.AddedTo != null)
            {
                sql = sql.Where("n.createDate < @0", filter.AddedTo.Value.UtcDateTime);
            }

            if (filter.AddedById != null)
            {
                sql = sql.Where("n.nodeUser = @0", filter.AddedById.Value);
            }

            if (string.IsNullOrEmpty(filter.FileType) == false)
            {
                sql = sql.Where("mc.fileType = @0", filter.FileType);
            }

            if (filter.FolderId == _rootId)
            {
                sql = sql.Where("n.parentId = @0", _rootId);
            }
            else if (filter.FolderId != null)
            {
                Sql<ISqlContext> folderPathSql = scope.SqlContext.Sql()
                    .Select("n.path")
                    .From("umbracoNode n")
                    .Where("n.id = @0", filter.FolderId.Value);

                string? folderPath = scope.Database.ExecuteScalar<string?>(folderPathSql);
                sql = sql.Where("n.path LIKE @0", folderPath + ",%");
            }

            if (filter.HideUsedOnlyByTrashedItems)
            {
                sql = sql.Where("mc.usedOnlyByTrashedItems = @0", false);
            }

            return sql;
        }

        private static Sql<ISqlContext> AddCandidateSource(IScope scope, Sql<ISqlContext> selectSql, List<string>? startNodePaths, int runId)
        {
            ISqlSyntaxProvider sqlSyntax = scope.SqlContext.SqlSyntax;
            string candidateTable = sqlSyntax.GetQuotedTableName(MediaCandidateTableModel.TableName);

            Sql<ISqlContext> sql = selectSql
                .From($"{candidateTable} mc")
                .InnerJoin("umbracoNode n").On("n.id = mc.mediaId")
                .LeftJoin("umbracoUser u").On("u.id = n.nodeUser")
                .Where("mc.runId = @0", runId)
                .Where("n.nodeObjectType = @0", UmbracoConstants.ObjectTypes.Media)
                .Where("n.trashed = 0");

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

        private static Sql<ISqlContext> AddOrderBy(Sql<ISqlContext> sql, UnusedMediaOrderBy orderBy, bool orderDescending)
        {
            string direction = orderDescending ? "DESC" : "ASC";

            string orderByColumns;
            switch (orderBy)
            {
                case UnusedMediaOrderBy.FileType:
                    orderByColumns = $"mc.fileType {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnusedMediaOrderBy.FileSize:
                    orderByColumns = $"mc.fileSize {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnusedMediaOrderBy.DateAdded:
                    orderByColumns = $"n.createDate {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                case UnusedMediaOrderBy.AddedBy:
                    orderByColumns = $"u.userName {direction}, n.text {direction}, n.uniqueId {direction}";
                    break;
                default:
                    orderByColumns = $"n.text {direction}, n.uniqueId {direction}";
                    break;
            }

            Sql<ISqlContext> orderedSql = sql.OrderBy(orderByColumns);

            return orderedSql;
        }

        private static Dictionary<int, MediaDetailsRowModel> GetDetails(IScope scope, List<int> mediaIds)
        {
            var details = new Dictionary<int, MediaDetailsRowModel>();
            if (mediaIds.Count == 0)
            {
                return details;
            }

            string current = scope.SqlContext.SqlSyntax.GetQuotedColumnName("current");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("n.id AS Id, ct.icon AS Icon, mv.path AS Path")
                .From("umbracoNode n")
                .InnerJoin("umbracoContent c").On("c.nodeId = n.id")
                .InnerJoin("cmsContentType ct").On("ct.nodeId = c.contentTypeId")
                .LeftJoin("umbracoContentVersion cv").On($"cv.nodeId = n.id AND cv.{current} = 1")
                .LeftJoin("umbracoMediaVersion mv").On("mv.id = cv.id")
                .Where("n.id IN (@0)", mediaIds);

            List<MediaDetailsRowModel> rows = scope.Database.Fetch<MediaDetailsRowModel>(sql);
            foreach (MediaDetailsRowModel row in rows)
            {
                details[row.Id] = row;
            }

            return details;
        }

        private static Dictionary<int, MediaUseRowModel> GetOwners(IScope scope, List<int> ownerIds)
        {
            var owners = new Dictionary<int, MediaUseRowModel>();
            if (ownerIds.Count == 0)
            {
                return owners;
            }

            int[][] chunks = ownerIds
                .Chunk(_maxParametersPerQuery)
                .ToArray();

            foreach (int[] chunk in chunks)
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("o.id AS OwnerId, o.text AS OwnerName, o.nodeObjectType AS OwnerObjectType, o.trashed AS OwnerTrashed")
                    .From("umbracoNode o")
                    .Where("o.id IN (@0)", chunk);

                List<MediaUseRowModel> rows = scope.Database.Fetch<MediaUseRowModel>(sql);
                foreach (MediaUseRowModel row in rows)
                {
                    owners[row.OwnerId!.Value] = row;
                }
            }

            return owners;
        }

        private static void FillUses(MediaUsesItemResponseModel item, IEnumerable<MediaUseRowModel> useRows, bool isMoveBlocked)
        {
            var uses = new List<MediaUseResponseModel>();
            var seenOwnerIds = new HashSet<int>();
            var seenSources = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            foreach (MediaUseRowModel useRow in useRows)
            {
                if (useRow.OwnerId != null)
                {
                    bool isNewOwner = seenOwnerIds.Add(useRow.OwnerId.Value);
                    if (isNewOwner == false)
                    {
                        continue;
                    }

                    var use = new MediaUseResponseModel
                    {
                        Kind = GetUseKind(useRow.OwnerObjectType),
                        Name = useRow.OwnerName ?? useRow.OwnerId.Value.ToString(),
                        IsTrashed = useRow.OwnerTrashed == true
                    };

                    uses.Add(use);
                }
                else if (string.IsNullOrEmpty(useRow.Source) == false)
                {
                    bool isNewSource = seenSources.Add(useRow.Source);
                    if (isNewSource == false)
                    {
                        continue;
                    }

                    var use = new MediaUseResponseModel
                    {
                        Kind = useRow.SourceKind,
                        Name = useRow.Source
                    };

                    uses.Add(use);
                }
            }

            List<MediaUseResponseModel> sortedUses = uses
                .OrderBy(x => x.IsTrashed)
                .ThenBy(x => x.Kind)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ToList();

            bool isInUse = sortedUses.Any(x => x.IsTrashed == false);
            if (isInUse)
            {
                item.Status = MediaUsesStatus.InUse;
            }

            item.TotalUses = sortedUses.Count;
            item.IsMoveBlocked = isMoveBlocked;
            item.Uses = sortedUses
                .Take(_maxUsesPerItem)
                .ToList();
        }

        private static MediaUseKind GetUseKind(Guid? objectType)
        {
            if (objectType == UmbracoConstants.ObjectTypes.Document)
            {
                return MediaUseKind.Document;
            }

            if (objectType == UmbracoConstants.ObjectTypes.DocumentBlueprint)
            {
                return MediaUseKind.DocumentBlueprint;
            }

            if (objectType == UmbracoConstants.ObjectTypes.Media)
            {
                return MediaUseKind.Media;
            }

            if (objectType == UmbracoConstants.ObjectTypes.Member)
            {
                return MediaUseKind.Member;
            }

            return MediaUseKind.Other;
        }

        private List<string>? GetStartNodePaths()
        {
            var noAccess = new List<string>();

            IUser? user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;
            if (user == null)
            {
                return noAccess;
            }

            int[]? startNodeIds = user.CalculateMediaStartNodeIds(_entityService, _appCaches);
            if (startNodeIds == null || startNodeIds.Length == 0)
            {
                return noAccess;
            }

            if (startNodeIds.Contains(_rootId))
            {
                return null;
            }

            string[]? paths = user.GetMediaStartNodePaths(_entityService, _appCaches);
            if (paths == null)
            {
                return noAccess;
            }

            List<string> startNodePaths = paths.ToList();

            return startNodePaths;
        }

        private string? GetImageUrl(string? path, int size)
        {
            if (string.IsNullOrEmpty(path))
            {
                return null;
            }

            string extension = Path.GetExtension(path)
                .TrimStart('.')
                .ToLowerInvariant();

            if (extension == _vectorGraphicsExtension)
            {
                return path;
            }

            bool isImage = _imageUrlGenerator.SupportedImageFileTypes.Contains(extension, StringComparer.OrdinalIgnoreCase);
            if (isImage == false)
            {
                return null;
            }

            var options = new ImageUrlGenerationOptions(path)
            {
                Width = size,
                Height = size,
                ImageCropMode = ImageCropMode.Max
            };

            string? imageUrl = _imageUrlGenerator.GetImageUrl(options);

            return imageUrl;
        }

        private Dictionary<int, IUser> GetUsers(IEnumerable<int> userIds)
        {
            int[] ids = userIds
                .Distinct()
                .ToArray();

            var users = new Dictionary<int, IUser>();
            if (ids.Length == 0)
            {
                return users;
            }

            IEnumerable<IUser> foundUsers = _userService.GetUsersById(ids);
            foreach (IUser user in foundUsers)
            {
                users[user.Id] = user;
            }

            return users;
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
