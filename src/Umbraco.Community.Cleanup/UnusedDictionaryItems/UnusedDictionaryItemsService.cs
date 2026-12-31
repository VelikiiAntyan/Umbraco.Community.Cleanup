using System.IO.Compression;
using System.Text;
using System.Xml.Linq;
using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Community.Cleanup.Actions;
using Umbraco.Community.Cleanup.UnusedDictionaryItems.Models;
using Umbraco.Extensions;

namespace Umbraco.Community.Cleanup.UnusedDictionaryItems
{
    public interface IUnusedDictionaryItemsService
    {
        Task<UnusedDictionaryItemsPageResponseModel?> GetPage(UnusedDictionaryItemsFilterModel filter, UnusedDictionaryItemsOrderBy orderBy, string? orderLanguage, bool orderDescending, int skip, int take);

        Task<UnusedDictionaryItemsExportModel> Export(IEnumerable<Guid> ids);

        Task<List<DeleteUnusedDictionaryItemResultModel>> Delete(IEnumerable<Guid> ids, Guid userKey);
    }

    public class UnusedDictionaryItemsService : IUnusedDictionaryItemsService
    {
        private const string _exportFileExtension = ".udt";
        private const int _maxExportFileNameLength = 100;
        private const char _firstPrintableChar = ' ';

        private static readonly char[] _invalidFileNameChars = { '<', '>', ':', '"', '/', '\\', '|', '?', '*' };

        private readonly IDictionaryItemService _dictionaryItemService;
        private readonly ILanguageService _languageService;
        private readonly IDictionaryKeyUseFinder _dictionaryKeyUseFinder;
        private readonly IEntityXmlSerializer _entityXmlSerializer;
        private readonly IActionLogger _actionLogger;
        private readonly ILogger<UnusedDictionaryItemsService> _logger;

        public UnusedDictionaryItemsService(
            IDictionaryItemService dictionaryItemService,
            ILanguageService languageService,
            IDictionaryKeyUseFinder dictionaryKeyUseFinder,
            IEntityXmlSerializer entityXmlSerializer,
            IActionLogger actionLogger,
            ILogger<UnusedDictionaryItemsService> logger)
        {
            _dictionaryItemService = dictionaryItemService;
            _languageService = languageService;
            _dictionaryKeyUseFinder = dictionaryKeyUseFinder;
            _entityXmlSerializer = entityXmlSerializer;
            _actionLogger = actionLogger;
            _logger = logger;
        }

        public async Task<UnusedDictionaryItemsPageResponseModel?> GetPage(UnusedDictionaryItemsFilterModel filter, UnusedDictionaryItemsOrderBy orderBy, string? orderLanguage, bool orderDescending, int skip, int take)
        {
            List<ILanguage> languages = await GetLanguages();

            string? orderIsoCode = null;
            if (orderBy == UnusedDictionaryItemsOrderBy.Value)
            {
                ILanguage? orderByLanguage = languages.FirstOrDefault(x => string.Equals(x.IsoCode, orderLanguage, StringComparison.OrdinalIgnoreCase));
                if (orderByLanguage == null)
                {
                    return null;
                }

                orderIsoCode = orderByLanguage.IsoCode;
            }

            DictionaryItemTree tree = await GetTree();
            DictionaryKeyUses uses = _dictionaryKeyUseFinder.GetUses();
            Dictionary<Guid, bool> subtreeUses = GetSubtreeUses(tree, uses);

            var itemsBelow = new Dictionary<Guid, int>();
            var unusedItems = new List<IDictionaryItem>();
            foreach (IDictionaryItem item in tree.Items)
            {
                if (subtreeUses[item.Key])
                {
                    continue;
                }

                unusedItems.Add(item);
                itemsBelow[item.Key] = tree.GetDescendants(item.Key).Count;
            }

            List<IDictionaryItem> filteredItems = unusedItems
                .Where(x => MatchesFilter(x, itemsBelow[x.Key], filter))
                .ToList();

            List<IDictionaryItem> sortedItems = Sort(filteredItems, orderBy, orderIsoCode, orderDescending, tree, itemsBelow);

            List<IDictionaryItem> pageItems = sortedItems
                .Skip(skip)
                .Take(take)
                .ToList();

            var items = new List<UnusedDictionaryItemResponseModel>();
            foreach (IDictionaryItem item in pageItems)
            {
                var responseItem = new UnusedDictionaryItemResponseModel
                {
                    Id = item.Key,
                    Key = item.ItemKey,
                    ParentKey = tree.GetParent(item)?.ItemKey,
                    ItemsBelow = itemsBelow[item.Key]
                };

                foreach (ILanguage language in languages)
                {
                    responseItem.Values.Add(new UnusedDictionaryItemValueResponseModel
                    {
                        IsoCode = language.IsoCode,
                        Value = GetValue(item, language.IsoCode)
                    });
                }

                items.Add(responseItem);
            }

            var responseLanguages = new List<UnusedDictionaryItemLanguageResponseModel>();
            foreach (ILanguage language in languages)
            {
                responseLanguages.Add(new UnusedDictionaryItemLanguageResponseModel
                {
                    IsoCode = language.IsoCode,
                    Name = language.CultureName
                });
            }

            var page = new UnusedDictionaryItemsPageResponseModel
            {
                Total = filteredItems.Count,
                Languages = responseLanguages,
                Items = items
            };

            return page;
        }

        public async Task<UnusedDictionaryItemsExportModel> Export(IEnumerable<Guid> ids)
        {
            DictionaryItemTree tree = await GetTree();
            var selectedIds = new HashSet<Guid>(ids);

            var topItems = new List<IDictionaryItem>();
            foreach (Guid id in selectedIds)
            {
                IDictionaryItem? item = tree.Get(id);
                if (item == null)
                {
                    continue;
                }

                bool isExportedWithAncestor = tree.HasAncestorIn(item, selectedIds);
                if (isExportedWithAncestor)
                {
                    continue;
                }

                topItems.Add(item);
            }

            List<IDictionaryItem> sortedTopItems = topItems
                .OrderBy(x => x.ItemKey, StringComparer.OrdinalIgnoreCase)
                .ToList();

            using var stream = new MemoryStream();
            using (var archive = new ZipArchive(stream, ZipArchiveMode.Create, leaveOpen: true))
            {
                var fileNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                foreach (IDictionaryItem item in sortedTopItems)
                {
                    XElement xml = _entityXmlSerializer.Serialize(item, includeChildren: true);
                    byte[] content = Encoding.UTF8.GetBytes(xml.ToDataString());
                    string fileName = GetExportFileName(item.ItemKey, fileNames);

                    ZipArchiveEntry entry = archive.CreateEntry(fileName);
                    using Stream entryStream = entry.Open();
                    entryStream.Write(content);
                }
            }

            var export = new UnusedDictionaryItemsExportModel
            {
                ItemCount = sortedTopItems.Count,
                Content = stream.ToArray()
            };

            return export;
        }

        public async Task<List<DeleteUnusedDictionaryItemResultModel>> Delete(IEnumerable<Guid> ids, Guid userKey)
        {
            List<Guid> distinctIds = ids
                .Distinct()
                .ToList();

            DictionaryItemTree tree = await GetTree();
            DictionaryKeyUses uses = _dictionaryKeyUseFinder.GetUses();
            Dictionary<Guid, bool> subtreeUses = GetSubtreeUses(tree, uses);

            List<Guid> orderedIds = distinctIds
                .OrderBy(x => GetDepth(tree, x))
                .ToList();

            var deletedIds = new HashSet<Guid>();
            var deletedKeys = new List<string>();
            var resultsById = new Dictionary<Guid, DeleteUnusedDictionaryItemResultModel>();
            foreach (Guid id in orderedIds)
            {
                var result = new DeleteUnusedDictionaryItemResultModel { Id = id };
                resultsById[id] = result;

                IDictionaryItem? item = tree.Get(id);
                if (item == null)
                {
                    result.Status = DeleteUnusedDictionaryItemStatus.NotFound;
                    continue;
                }

                result.Key = item.ItemKey;

                if (deletedIds.Contains(id))
                {
                    result.Status = DeleteUnusedDictionaryItemStatus.Deleted;
                    continue;
                }

                if (subtreeUses[id])
                {
                    result.Status = DeleteUnusedDictionaryItemStatus.InUse;
                    continue;
                }

                List<IDictionaryItem> descendants = tree.GetDescendants(id);

                Attempt<IDictionaryItem?, DictionaryItemOperationStatus> attempt;
                try
                {
                    attempt = await _dictionaryItemService.DeleteAsync(id, userKey);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Could not delete the dictionary item {key}", item.ItemKey);
                    result.Status = DeleteUnusedDictionaryItemStatus.Failed;
                    continue;
                }

                if (attempt.Success)
                {
                    result.Status = DeleteUnusedDictionaryItemStatus.Deleted;
                    deletedIds.Add(id);
                    deletedKeys.Add(item.ItemKey);
                    foreach (IDictionaryItem descendant in descendants)
                    {
                        deletedIds.Add(descendant.Key);
                        deletedKeys.Add(descendant.ItemKey);
                    }

                    continue;
                }

                _logger.LogWarning("Umbraco did not delete the dictionary item {key} ({id}): {reason}", item.ItemKey, id, attempt.Status);

                if (attempt.Status == DictionaryItemOperationStatus.ItemNotFound)
                {
                    result.Status = DeleteUnusedDictionaryItemStatus.NotFound;
                }
                else
                {
                    result.Status = DeleteUnusedDictionaryItemStatus.Failed;
                    result.Message = attempt.Status.ToString();
                }
            }

            var results = new List<DeleteUnusedDictionaryItemResultModel>();
            foreach (Guid id in distinctIds)
            {
                results.Add(resultsById[id]);
            }

            int deletedCount = results.Count(x => x.Status == DeleteUnusedDictionaryItemStatus.Deleted);
            _actionLogger.LogResult("Unused dictionary items", ActionLogger.Deleted, deletedCount, results.Count, deletedKeys);

            return results;
        }

        private async Task<List<ILanguage>> GetLanguages()
        {
            IEnumerable<ILanguage> allLanguages = await _languageService.GetAllAsync();

            List<ILanguage> languages = allLanguages
                .OrderByDescending(x => x.IsDefault)
                .ThenBy(x => x.CultureName, StringComparer.OrdinalIgnoreCase)
                .ToList();

            return languages;
        }

        private async Task<DictionaryItemTree> GetTree()
        {
            IEnumerable<IDictionaryItem> items = await _dictionaryItemService.GetDescendantsAsync(null);

            var tree = new DictionaryItemTree(items);

            return tree;
        }

        private static int GetDepth(DictionaryItemTree tree, Guid id)
        {
            IDictionaryItem? item = tree.Get(id);
            if (item == null)
            {
                return 0;
            }

            int depth = tree.GetDepth(item);

            return depth;
        }

        private static Dictionary<Guid, bool> GetSubtreeUses(DictionaryItemTree tree, DictionaryKeyUses uses)
        {
            var subtreeUses = new Dictionary<Guid, bool>();
            foreach (IDictionaryItem item in tree.Items)
            {
                IsSubtreeUsed(item, tree, uses, subtreeUses);
            }

            return subtreeUses;
        }

        private static bool IsSubtreeUsed(IDictionaryItem item, DictionaryItemTree tree, DictionaryKeyUses uses, Dictionary<Guid, bool> subtreeUses)
        {
            if (subtreeUses.TryGetValue(item.Key, out bool knownUse))
            {
                return knownUse;
            }

            bool isUsed = uses.IsUsed(item.ItemKey);
            foreach (IDictionaryItem child in tree.GetChildren(item.Key))
            {
                bool isChildUsed = IsSubtreeUsed(child, tree, uses, subtreeUses);
                if (isChildUsed)
                {
                    isUsed = true;
                }
            }

            subtreeUses[item.Key] = isUsed;

            return isUsed;
        }

        private static bool MatchesFilter(IDictionaryItem item, int itemsBelow, UnusedDictionaryItemsFilterModel filter)
        {
            if (string.IsNullOrWhiteSpace(filter.Key) == false)
            {
                string keyText = filter.Key.Trim();
                bool containsKeyText = item.ItemKey.Contains(keyText, StringComparison.OrdinalIgnoreCase);
                if (containsKeyText == false)
                {
                    return false;
                }
            }

            if (filter.HasItemsBelow != null)
            {
                bool hasItemsBelow = itemsBelow > 0;
                if (hasItemsBelow != filter.HasItemsBelow.Value)
                {
                    return false;
                }
            }

            if (filter.HasValue != null)
            {
                bool hasValue = HasValue(item);
                if (hasValue != filter.HasValue.Value)
                {
                    return false;
                }
            }

            return true;
        }

        private static bool HasValue(IDictionaryItem item)
        {
            foreach (IDictionaryTranslation translation in item.Translations)
            {
                if (string.IsNullOrWhiteSpace(translation.Value) == false)
                {
                    return true;
                }
            }

            return false;
        }

        private static string GetValue(IDictionaryItem item, string? isoCode)
        {
            foreach (IDictionaryTranslation translation in item.Translations)
            {
                if (string.Equals(translation.LanguageIsoCode, isoCode, StringComparison.OrdinalIgnoreCase))
                {
                    return translation.Value ?? string.Empty;
                }
            }

            return string.Empty;
        }

        private static List<IDictionaryItem> Sort(
            List<IDictionaryItem> items,
            UnusedDictionaryItemsOrderBy orderBy,
            string? orderIsoCode,
            bool orderDescending,
            DictionaryItemTree tree,
            Dictionary<Guid, int> itemsBelow)
        {
            IOrderedEnumerable<IDictionaryItem> sortedItems;
            switch (orderBy)
            {
                case UnusedDictionaryItemsOrderBy.Value:
                    sortedItems = OrderBy(items, x => GetValue(x, orderIsoCode), StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedDictionaryItemsOrderBy.Parent:
                    sortedItems = OrderBy(items, x => tree.GetParent(x)?.ItemKey ?? string.Empty, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
                case UnusedDictionaryItemsOrderBy.ItemsBelow:
                    sortedItems = OrderBy(items, x => itemsBelow[x.Key], Comparer<int>.Default, orderDescending);
                    break;
                default:
                    sortedItems = OrderBy(items, x => x.ItemKey, StringComparer.OrdinalIgnoreCase, orderDescending);
                    break;
            }

            if (orderDescending)
            {
                sortedItems = sortedItems
                    .ThenByDescending(x => x.ItemKey, StringComparer.OrdinalIgnoreCase)
                    .ThenByDescending(x => x.Key);
            }
            else
            {
                sortedItems = sortedItems
                    .ThenBy(x => x.ItemKey, StringComparer.OrdinalIgnoreCase)
                    .ThenBy(x => x.Key);
            }

            List<IDictionaryItem> result = sortedItems.ToList();

            return result;
        }

        private static IOrderedEnumerable<IDictionaryItem> OrderBy<TKey>(
            IEnumerable<IDictionaryItem> items,
            Func<IDictionaryItem, TKey> keySelector,
            IComparer<TKey> comparer,
            bool orderDescending)
        {
            if (orderDescending)
            {
                return items.OrderByDescending(keySelector, comparer);
            }

            return items.OrderBy(keySelector, comparer);
        }

        private static string GetExportFileName(string itemKey, HashSet<string> fileNames)
        {
            var nameBuilder = new StringBuilder();
            foreach (char character in itemKey)
            {
                bool isInvalid = character < _firstPrintableChar || _invalidFileNameChars.Contains(character);
                nameBuilder.Append(isInvalid ? '_' : character);
            }

            string baseName = nameBuilder.ToString().Trim();
            if (baseName.Length > _maxExportFileNameLength)
            {
                baseName = baseName.Substring(0, _maxExportFileNameLength);
            }

            if (baseName.Length == 0)
            {
                baseName = "item";
            }

            string fileName = baseName + _exportFileExtension;
            int number = 2;
            while (fileNames.Add(fileName) == false)
            {
                fileName = $"{baseName} ({number}){_exportFileExtension}";
                number++;
            }

            return fileName;
        }
    }
}
