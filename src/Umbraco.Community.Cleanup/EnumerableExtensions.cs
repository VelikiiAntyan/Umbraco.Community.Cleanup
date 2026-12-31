namespace Umbraco.Community.Cleanup
{
    public static class EnumerableExtensions
    {
        public static IOrderedEnumerable<T> OrderBy<T, TKey>(this IEnumerable<T> items, Func<T, TKey> keySelector, IComparer<TKey> comparer, bool orderDescending)
        {
            if (orderDescending)
            {
                return items.OrderByDescending(keySelector, comparer);
            }

            return items.OrderBy(keySelector, comparer);
        }
    }
}
