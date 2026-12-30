namespace Umbraco.Community.Cleanup.UnusedDictionaryItems.Models
{
    public class UnusedDictionaryItemsPageResponseModel
    {
        public int Total { get; set; }

        public bool IsDeleteForbidden { get; set; }

        public List<UnusedDictionaryItemLanguageResponseModel> Languages { get; set; } = new();

        public List<UnusedDictionaryItemResponseModel> Items { get; set; } = new();
    }

    public class UnusedDictionaryItemLanguageResponseModel
    {
        public string IsoCode { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;
    }

    public class UnusedDictionaryItemResponseModel
    {
        public Guid Id { get; set; }

        public string Key { get; set; } = string.Empty;

        public string? ParentKey { get; set; }

        public int ItemsBelow { get; set; }

        public List<UnusedDictionaryItemValueResponseModel> Values { get; set; } = new();
    }

    public class UnusedDictionaryItemValueResponseModel
    {
        public string IsoCode { get; set; } = string.Empty;

        public string Value { get; set; } = string.Empty;
    }

    public class DictionaryLabelRowModel
    {
        public string? LabelText { get; set; }
    }
}
