using Umbraco.Cms.Core.Models;

namespace Umbraco.Community.Cleanup.UnusedDictionaryItems
{
    public class DictionaryItemTree
    {
        private readonly Dictionary<Guid, IDictionaryItem> _itemsById = new();
        private readonly Dictionary<Guid, List<IDictionaryItem>> _childrenById = new();

        public DictionaryItemTree(IEnumerable<IDictionaryItem> items)
        {
            Items = items.ToList();

            foreach (IDictionaryItem item in Items)
            {
                _itemsById[item.Key] = item;

                if (item.ParentId == null)
                {
                    continue;
                }

                if (_childrenById.TryGetValue(item.ParentId.Value, out List<IDictionaryItem>? children) == false)
                {
                    children = new List<IDictionaryItem>();
                    _childrenById[item.ParentId.Value] = children;
                }

                children.Add(item);
            }
        }

        public List<IDictionaryItem> Items { get; }

        public IDictionaryItem? Get(Guid id)
        {
            IDictionaryItem? item = _itemsById.GetValueOrDefault(id);

            return item;
        }

        public IDictionaryItem? GetParent(IDictionaryItem item)
        {
            if (item.ParentId == null)
            {
                return null;
            }

            IDictionaryItem? parent = _itemsById.GetValueOrDefault(item.ParentId.Value);

            return parent;
        }

        public List<IDictionaryItem> GetChildren(Guid id)
        {
            List<IDictionaryItem> children = _childrenById.GetValueOrDefault(id) ?? new List<IDictionaryItem>();

            return children;
        }

        public List<IDictionaryItem> GetDescendants(Guid id)
        {
            var descendants = new List<IDictionaryItem>();
            var pending = new Stack<IDictionaryItem>(GetChildren(id));
            while (pending.Count > 0)
            {
                IDictionaryItem item = pending.Pop();
                descendants.Add(item);

                foreach (IDictionaryItem child in GetChildren(item.Key))
                {
                    pending.Push(child);
                }
            }

            return descendants;
        }

        public int GetDepth(IDictionaryItem item)
        {
            int depth = 0;
            IDictionaryItem? parent = GetParent(item);
            while (parent != null)
            {
                depth++;
                parent = GetParent(parent);
            }

            return depth;
        }

        public bool HasAncestorIn(IDictionaryItem item, HashSet<Guid> ids)
        {
            IDictionaryItem? parent = GetParent(item);
            while (parent != null)
            {
                if (ids.Contains(parent.Key))
                {
                    return true;
                }

                parent = GetParent(parent);
            }

            return false;
        }
    }
}
