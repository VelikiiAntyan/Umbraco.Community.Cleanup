using Umbraco.Community.Cleanup.References;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;

namespace Umbraco.Community.Cleanup.UnpublishedPages
{
    public class PageReferenceFinder : IReferenceFinder
    {
        private const string _pageUdiPrefix = "umb://document/";
        private const string _escapedSlash = "\\/";
        private const string _encodedSlash = "%2f";

        private readonly EntityKeyFinder _keyFinder;
        private readonly HashSet<int> _pageIds = new();

        public PageReferenceFinder(IEnumerable<PageLookupRowModel> pages)
        {
            var pageIdsByKey = new Dictionary<Guid, int>();
            foreach (PageLookupRowModel page in pages)
            {
                pageIdsByKey[page.UniqueId] = page.Id;
                _pageIds.Add(page.Id);
            }

            _keyFinder = new EntityKeyFinder(_pageUdiPrefix, pageIdsByKey);
        }

        public bool IsKnownId(int id)
        {
            bool isPageId = _pageIds.Contains(id);

            return isPageId;
        }

        public void FindIds(string? value, HashSet<int> ids)
        {
            if (string.IsNullOrEmpty(value))
            {
                return;
            }

            string text = value;
            if (text.Contains(_escapedSlash, StringComparison.Ordinal))
            {
                text = text.Replace(_escapedSlash, "/");
            }

            _keyFinder.FindDashedKeys(text, ids);
            _keyFinder.FindUdis(text, ids);

            bool hasEncodedSlash = text.Contains(_encodedSlash, StringComparison.OrdinalIgnoreCase);
            if (hasEncodedSlash)
            {
                string decodedText = Uri.UnescapeDataString(text);
                _keyFinder.FindUdis(decodedText, ids);
            }
        }
    }
}
