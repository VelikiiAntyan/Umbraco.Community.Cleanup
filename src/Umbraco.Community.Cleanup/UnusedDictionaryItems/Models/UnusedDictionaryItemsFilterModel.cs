namespace Umbraco.Community.Cleanup.UnusedDictionaryItems.Models
{
    public class UnusedDictionaryItemsFilterModel
    {
        public string? Key { get; set; }

        public bool? HasItemsBelow { get; set; }

        public bool? HasValue { get; set; }
    }
}
