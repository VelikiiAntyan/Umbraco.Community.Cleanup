using Microsoft.Extensions.Logging;
using NPoco;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Actions;
using Umbraco.Community.Cleanup.UnusedDataTypes.Models;
using Umbraco.Extensions;

namespace Umbraco.Community.Cleanup.UnusedDataTypes
{
    public interface IUnusedDataTypesService
    {
        Task<UnusedDataTypesPageResponseModel> GetPage(UnusedDataTypesFilterModel filter, UnusedDataTypesOrderBy orderBy, bool orderDescending, int skip, int take);

        Task<UnusedDataTypesFilterOptionsResponseModel> GetFilterOptions(UnusedDataTypesFilterModel filter);

        Task<List<DeleteUnusedDataTypeResultModel>> Delete(IEnumerable<Guid> ids, Guid userKey);
    }

    public class UnusedDataTypesService : IUnusedDataTypesService
    {
        private const int _rootFolderId = Umbraco.Cms.Core.Constants.System.Root;

        private static readonly string? _dataTypeEntityType = UmbracoObjectTypes.DataType.GetName();

        private static readonly string _newAuditType = AuditType.New.ToString();

        private static readonly Guid _dataTypeObjectType = Umbraco.Cms.Core.Constants.ObjectTypes.DataType;

        private static readonly List<string> _saveAuditTypes = new List<string>
        {
            AuditType.New.ToString(),
            AuditType.Save.ToString(),
            AuditType.Copy.ToString(),
            AuditType.Sort.ToString()
        };

        private readonly IDataTypeService _dataTypeService;
        private readonly IDataTypeContainerService _dataTypeContainerService;
        private readonly IUserService _userService;
        private readonly IScopeProvider _scopeProvider;
        private readonly IActionLogger _actionLogger;
        private readonly ILogger<UnusedDataTypesService> _logger;

        public UnusedDataTypesService(
            IDataTypeService dataTypeService,
            IDataTypeContainerService dataTypeContainerService,
            IUserService userService,
            IScopeProvider scopeProvider,
            IActionLogger actionLogger,
            ILogger<UnusedDataTypesService> logger)
        {
            _dataTypeService = dataTypeService;
            _dataTypeContainerService = dataTypeContainerService;
            _userService = userService;
            _scopeProvider = scopeProvider;
            _actionLogger = actionLogger;
            _logger = logger;
        }

        public async Task<UnusedDataTypesPageResponseModel> GetPage(UnusedDataTypesFilterModel filter, UnusedDataTypesOrderBy orderBy, bool orderDescending, int skip, int take)
        {
            List<UnusedDataTypeRowModel> unusedDataTypes = GetUnusedDataTypes();
            DataTypeAuditModel audit = GetAudit();

            var createDates = new Dictionary<int, DateTimeOffset>();
            foreach (UnusedDataTypeRowModel dataType in unusedDataTypes)
            {
                createDates[dataType.Id] = GetCreateDate(dataType, audit.CreateDates);
            }

            List<UnusedDataTypeRowModel> filteredDataTypes = unusedDataTypes
                .Where(x => MatchesFilter(x, createDates[x.Id], filter))
                .ToList();

            Dictionary<int, string> folderPaths = await GetFolderPaths();

            List<UnusedDataTypeRowModel> sortedDataTypes = Sort(filteredDataTypes, orderBy, orderDescending, createDates, folderPaths, audit.LastSaves);

            List<UnusedDataTypeRowModel> pageDataTypes = sortedDataTypes
                .Skip(skip)
                .Take(take)
                .ToList();

            var userIds = new HashSet<int>();
            foreach (UnusedDataTypeRowModel dataType in pageDataTypes)
            {
                if (dataType.CreatorId != null)
                {
                    userIds.Add(dataType.CreatorId.Value);
                }

                DataTypeAuditRowModel? lastSave = audit.LastSaves.GetValueOrDefault(dataType.Id);
                if (lastSave?.UserId != null)
                {
                    userIds.Add(lastSave.UserId.Value);
                }
            }

            Dictionary<int, IUser> users = GetUsers(userIds);

            var items = new List<UnusedDataTypeResponseModel>();
            foreach (UnusedDataTypeRowModel dataType in pageDataTypes)
            {
                var item = new UnusedDataTypeResponseModel
                {
                    Id = dataType.UniqueId,
                    Name = dataType.Name ?? string.Empty,
                    EditorAlias = dataType.EditorAlias,
                    EditorUiAlias = dataType.EditorUiAlias,
                    FolderPath = folderPaths.GetValueOrDefault(dataType.ParentId),
                    CreateDate = createDates[dataType.Id],
                    CreatorName = GetUserName(users, dataType.CreatorId)
                };

                DataTypeAuditRowModel? lastSave = audit.LastSaves.GetValueOrDefault(dataType.Id);
                if (lastSave != null)
                {
                    item.LastSaveDate = AsUtc(lastSave.Datestamp);
                    item.LastSaveUserName = GetUserName(users, lastSave.UserId);
                }

                items.Add(item);
            }

            var page = new UnusedDataTypesPageResponseModel
            {
                Total = filteredDataTypes.Count,
                Items = items
            };

            return page;
        }

        public async Task<UnusedDataTypesFilterOptionsResponseModel> GetFilterOptions(UnusedDataTypesFilterModel filter)
        {
            List<UnusedDataTypeRowModel> unusedDataTypes = GetUnusedDataTypes();
            DataTypeAuditModel audit = GetAudit();
            Dictionary<int, string> folderPaths = await GetFolderPaths();

            var editorCounts = new Dictionary<string, int>();
            var folderCounts = new Dictionary<int, int>();
            var creatorCounts = new Dictionary<int, int>();
            foreach (UnusedDataTypeRowModel dataType in unusedDataTypes)
            {
                DateTimeOffset createDate = GetCreateDate(dataType, audit.CreateDates);

                bool isInDates = IsInDates(createDate, filter);
                bool isEditor = IsEditor(dataType, filter);
                bool isFolder = IsFolder(dataType, filter);
                bool isCreator = IsCreator(dataType, filter);

                editorCounts.TryAdd(dataType.EditorAlias, 0);
                if (isInDates && isFolder && isCreator)
                {
                    editorCounts[dataType.EditorAlias]++;
                }

                folderCounts.TryAdd(dataType.ParentId, 0);
                if (isInDates && isEditor && isCreator)
                {
                    folderCounts[dataType.ParentId]++;
                }

                if (dataType.CreatorId == null)
                {
                    continue;
                }

                creatorCounts.TryAdd(dataType.CreatorId.Value, 0);
                if (isInDates && isEditor && isFolder)
                {
                    creatorCounts[dataType.CreatorId.Value]++;
                }
            }

            List<DataTypeEditorOptionResponseModel> editors = editorCounts
                .Select(x => new DataTypeEditorOptionResponseModel { Alias = x.Key, Count = x.Value })
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Alias, StringComparer.OrdinalIgnoreCase)
                .ToList();

            var folders = new List<FolderOptionResponseModel>();
            foreach (int folderId in folderCounts.Keys)
            {
                string path = string.Empty;
                if (folderId != _rootFolderId)
                {
                    path = folderPaths.GetValueOrDefault(folderId) ?? folderId.ToString();
                }

                folders.Add(new FolderOptionResponseModel { Id = folderId, Path = path, Count = folderCounts[folderId] });
            }

            Dictionary<int, IUser> users = GetUsers(creatorCounts.Keys);

            var creators = new List<UserOptionResponseModel>();
            foreach (int creatorId in creatorCounts.Keys)
            {
                IUser? user = users.GetValueOrDefault(creatorId);
                var creator = new UserOptionResponseModel
                {
                    Id = creatorId,
                    Name = GetUserName(users, creatorId) ?? creatorId.ToString(),
                    Email = user?.Email,
                    Count = creatorCounts[creatorId]
                };

                creators.Add(creator);
            }

            List<FolderOptionResponseModel> sortedFolders = folders
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Path, StringComparer.OrdinalIgnoreCase)
                .ToList();

            List<UserOptionResponseModel> sortedCreators = creators
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ThenBy(x => x.Email, StringComparer.OrdinalIgnoreCase)
                .ToList();

            var options = new UnusedDataTypesFilterOptionsResponseModel
            {
                Editors = editors,
                Folders = sortedFolders,
                Creators = sortedCreators
            };

            return options;
        }

        public async Task<List<DeleteUnusedDataTypeResultModel>> Delete(IEnumerable<Guid> ids, Guid userKey)
        {
            var results = new List<DeleteUnusedDataTypeResultModel>();
            foreach (Guid id in ids.Distinct())
            {
                DeleteUnusedDataTypeResultModel result;
                try
                {
                    result = await DeleteOne(id, userKey);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Could not delete the data type {id}", id);
                    result = new DeleteUnusedDataTypeResultModel
                    {
                        Id = id,
                        Status = DeleteUnusedDataTypeStatus.Failed
                    };
                }

                results.Add(result);
            }

            int deletedCount = results.Count(x => x.Status == DeleteUnusedDataTypeStatus.Deleted);
            _actionLogger.LogResult("Unused data types", ActionLogger.Deleted, deletedCount, results.Count);

            return results;
        }

        private async Task<DeleteUnusedDataTypeResultModel> DeleteOne(Guid id, Guid userKey)
        {
            var result = new DeleteUnusedDataTypeResultModel { Id = id };

            IDataType? dataType = await _dataTypeService.GetAsync(id);
            if (dataType == null)
            {
                result.Status = DeleteUnusedDataTypeStatus.NotFound;
                return result;
            }

            result.Name = dataType.Name;

            PagedModel<RelationItemModel> relations = await _dataTypeService.GetPagedRelationsAsync(id, 0, 0);
            if (relations.Total > 0)
            {
                result.Status = DeleteUnusedDataTypeStatus.InUse;
                return result;
            }

            bool isProtected = dataType.IsDeletableDataType() == false || UmbracoDefaultDataTypes.Contains(dataType);
            if (isProtected)
            {
                result.Status = DeleteUnusedDataTypeStatus.Protected;
                return result;
            }

            Attempt<IDataType?, DataTypeOperationStatus> attempt = await _dataTypeService.DeleteAsync(id, userKey);
            if (attempt.Success)
            {
                result.Status = DeleteUnusedDataTypeStatus.Deleted;
            }
            else
            {
                _logger.LogWarning("Umbraco did not delete the data type {name} ({id}): {reason}", dataType.Name, id, attempt.Status);
                result.Status = DeleteUnusedDataTypeStatus.Failed;
                result.Message = attempt.Status.ToString();
            }

            return result;
        }

        private List<UnusedDataTypeRowModel> GetUnusedDataTypes()
        {
            List<UnusedDataTypeRowModel> rows;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("n.id AS Id, n.uniqueId AS UniqueId, n.text AS Name, n.parentId AS ParentId, n.nodeUser AS CreatorId, n.createDate AS CreateDate, dt.propertyEditorAlias AS EditorAlias, dt.propertyEditorUiAlias AS EditorUiAlias")
                    .From("umbracoDataType dt")
                    .InnerJoin("umbracoNode n").On("n.id = dt.nodeId")
                    .Where("n.nodeObjectType = @0", _dataTypeObjectType)
                    .Where("NOT EXISTS (SELECT 1 FROM cmsPropertyType pt WHERE pt.dataTypeId = dt.nodeId)")
                    .Where("NOT EXISTS (SELECT 1 FROM cmsContentType ct WHERE ct.listView = n.uniqueId)");

                rows = scope.Database.Fetch<UnusedDataTypeRowModel>(sql);
            }

            List<UnusedDataTypeRowModel> unusedDataTypes = rows
                .Where(x => UmbracoDefaultDataTypes.Contains(x.Id, x.UniqueId) == false)
                .ToList();

            return unusedDataTypes;
        }

        private static bool MatchesFilter(UnusedDataTypeRowModel dataType, DateTimeOffset createDate, UnusedDataTypesFilterModel filter)
        {
            bool matchesFilter = IsEditor(dataType, filter)
                && IsFolder(dataType, filter)
                && IsCreator(dataType, filter)
                && IsInDates(createDate, filter);

            return matchesFilter;
        }

        private static bool IsEditor(UnusedDataTypeRowModel dataType, UnusedDataTypesFilterModel filter)
        {
            bool isEditor = string.IsNullOrEmpty(filter.EditorAlias) || dataType.EditorAlias == filter.EditorAlias;

            return isEditor;
        }

        private static bool IsFolder(UnusedDataTypeRowModel dataType, UnusedDataTypesFilterModel filter)
        {
            bool isFolder = filter.FolderId == null || dataType.ParentId == filter.FolderId;

            return isFolder;
        }

        private static bool IsCreator(UnusedDataTypeRowModel dataType, UnusedDataTypesFilterModel filter)
        {
            bool isCreator = filter.CreatorId == null || dataType.CreatorId == filter.CreatorId;

            return isCreator;
        }

        private static bool IsInDates(DateTimeOffset createDate, UnusedDataTypesFilterModel filter)
        {
            bool isAfterStart = filter.CreatedFrom == null || createDate >= filter.CreatedFrom.Value;
            bool isBeforeEnd = filter.CreatedTo == null || createDate < filter.CreatedTo.Value;

            return isAfterStart && isBeforeEnd;
        }

        private static List<UnusedDataTypeRowModel> Sort(
            List<UnusedDataTypeRowModel> dataTypes,
            UnusedDataTypesOrderBy orderBy,
            bool orderDescending,
            Dictionary<int, DateTimeOffset> createDates,
            Dictionary<int, string> folderPaths,
            Dictionary<int, DataTypeAuditRowModel> lastSaves)
        {
            IOrderedEnumerable<UnusedDataTypeRowModel> sortedDataTypes;
            switch (orderBy)
            {
                case UnusedDataTypesOrderBy.Editor:
                    sortedDataTypes = OrderBy(dataTypes, x => x.EditorAlias, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedDataTypesOrderBy.EditorUi:
                    sortedDataTypes = OrderBy(dataTypes, x => x.EditorUiAlias ?? string.Empty, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedDataTypesOrderBy.Folder:
                    sortedDataTypes = OrderBy(dataTypes, x => folderPaths.GetValueOrDefault(x.ParentId) ?? string.Empty, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedDataTypesOrderBy.Created:
                    sortedDataTypes = OrderBy(dataTypes, x => createDates[x.Id], Comparer<DateTimeOffset>.Default, orderDescending);
                    break;
                case UnusedDataTypesOrderBy.LastSaved:
                    sortedDataTypes = OrderBy(dataTypes, x => lastSaves.GetValueOrDefault(x.Id)?.Datestamp, Comparer<DateTime?>.Default, orderDescending);
                    break;
                default:
                    sortedDataTypes = OrderBy(dataTypes, x => x.Name ?? string.Empty, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
            }

            if (orderDescending)
            {
                sortedDataTypes = sortedDataTypes
                    .ThenByDescending(x => x.Name ?? string.Empty, StringComparer.OrdinalIgnoreCase)
                    .ThenByDescending(x => x.UniqueId);
            }
            else
            {
                sortedDataTypes = sortedDataTypes
                    .ThenBy(x => x.Name ?? string.Empty, StringComparer.OrdinalIgnoreCase)
                    .ThenBy(x => x.UniqueId);
            }

            List<UnusedDataTypeRowModel> result = sortedDataTypes.ToList();

            return result;
        }

        private static IOrderedEnumerable<UnusedDataTypeRowModel> OrderBy<TKey>(
            IEnumerable<UnusedDataTypeRowModel> dataTypes,
            Func<UnusedDataTypeRowModel, TKey> keySelector,
            IComparer<TKey> comparer,
            bool orderDescending)
        {
            if (orderDescending)
            {
                return dataTypes.OrderByDescending(keySelector, comparer);
            }

            return dataTypes.OrderBy(keySelector, comparer);
        }

        private DataTypeAuditModel GetAudit()
        {
            List<DataTypeAuditRowModel> rows;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select("NodeId, userId AS UserId, Datestamp, logHeader AS LogHeader")
                    .From("umbracoLog")
                    .Where("NodeId IN (SELECT nodeId FROM umbracoDataType)")
                    .Where("entityType = @0", _dataTypeEntityType)
                    .Where("logHeader IN (@0)", _saveAuditTypes)
                    .OrderBy("Datestamp");

                rows = scope.Database.Fetch<DataTypeAuditRowModel>(sql);
            }

            var audit = new DataTypeAuditModel();
            foreach (DataTypeAuditRowModel row in rows)
            {
                bool isFirstNew = row.LogHeader == _newAuditType && audit.CreateDates.ContainsKey(row.NodeId) == false;
                if (isFirstNew)
                {
                    audit.CreateDates[row.NodeId] = row.Datestamp;
                }

                audit.LastSaves[row.NodeId] = row;
            }

            return audit;
        }

        private static DateTimeOffset GetCreateDate(UnusedDataTypeRowModel dataType, Dictionary<int, DateTime> auditCreateDates)
        {
            if (auditCreateDates.TryGetValue(dataType.Id, out DateTime auditCreateDate))
            {
                return AsUtc(auditCreateDate);
            }

            return AsUtc(dataType.CreateDate);
        }

        private async Task<Dictionary<int, string>> GetFolderPaths()
        {
            IEnumerable<EntityContainer> allFolders = await _dataTypeContainerService.GetAllAsync();
            List<EntityContainer> folders = allFolders.ToList();
            Dictionary<int, EntityContainer> foldersById = folders.ToDictionary(x => x.Id);

            var folderPaths = new Dictionary<int, string>();
            foreach (EntityContainer folder in folders)
            {
                var names = new List<string>();
                EntityContainer? current = folder;
                while (current != null)
                {
                    names.Insert(0, current.Name ?? string.Empty);
                    current = foldersById.GetValueOrDefault(current.ParentId);
                }

                folderPaths[folder.Id] = string.Join(" / ", names);
            }

            return folderPaths;
        }

        private Dictionary<int, IUser> GetUsers(IEnumerable<int> userIds)
        {
            int[] ids = userIds.Distinct().ToArray();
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

        private static string? GetUserName(Dictionary<int, IUser> users, int? userId)
        {
            if (userId == null)
            {
                return null;
            }

            IUser? user = users.GetValueOrDefault(userId.Value);
            if (user == null)
            {
                return null;
            }

            string name = user.Name ?? user.Username;

            return name;
        }

        private static DateTimeOffset AsUtc(DateTime value)
        {
            DateTime utcValue = value.Kind switch
            {
                DateTimeKind.Utc => value,
                DateTimeKind.Local => value.ToUniversalTime(),
                _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
            };

            return new DateTimeOffset(utcValue);
        }
    }
}
