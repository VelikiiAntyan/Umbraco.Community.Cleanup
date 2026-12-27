namespace Umbraco.Community.Cleanup.References
{
    public class EntityKeyFinder
    {
        private const int _dashedGuidLength = 36;
        private const int _plainGuidLength = 32;
        private const int _firstDashOffset = 8;

        private readonly string _udiPrefix;
        private readonly Dictionary<Guid, int> _idsByKey;

        public EntityKeyFinder(string udiPrefix, Dictionary<Guid, int> idsByKey)
        {
            _udiPrefix = udiPrefix;
            _idsByKey = idsByKey;
        }

        public void FindDashedKeys(string text, HashSet<int> ids)
        {
            int searchIndex = _firstDashOffset;
            while (searchIndex < text.Length)
            {
                int dashIndex = text.IndexOf('-', searchIndex);
                if (dashIndex < 0)
                {
                    return;
                }

                int start = dashIndex - _firstDashOffset;
                bool fitsGuid = start >= 0 && start + _dashedGuidLength <= text.Length;
                if (fitsGuid == false)
                {
                    searchIndex = dashIndex + 1;
                    continue;
                }

                bool isGuid = Guid.TryParseExact(text.AsSpan(start, _dashedGuidLength), "D", out Guid key);
                if (isGuid == false)
                {
                    searchIndex = dashIndex + 1;
                    continue;
                }

                if (_idsByKey.TryGetValue(key, out int id))
                {
                    ids.Add(id);
                }

                searchIndex = start + _dashedGuidLength + _firstDashOffset;
            }
        }

        public void FindUdis(string text, HashSet<int> ids)
        {
            int searchIndex = 0;
            while (searchIndex < text.Length)
            {
                int prefixIndex = text.IndexOf(_udiPrefix, searchIndex, StringComparison.OrdinalIgnoreCase);
                if (prefixIndex < 0)
                {
                    return;
                }

                int start = prefixIndex + _udiPrefix.Length;
                searchIndex = start;
                if (start + _plainGuidLength > text.Length)
                {
                    return;
                }

                bool isGuid = Guid.TryParseExact(text.AsSpan(start, _plainGuidLength), "N", out Guid key);
                if (isGuid && _idsByKey.TryGetValue(key, out int id))
                {
                    ids.Add(id);
                }
            }
        }
    }
}
