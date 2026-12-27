namespace Umbraco.Community.Cleanup.UnusedDataTypes.Models
{
    public class UnusedDataTypesFilterModel
    {
        public string? EditorAlias { get; set; }

        public int? FolderId { get; set; }

        public int? CreatorId { get; set; }

        public DateTimeOffset? CreatedFrom { get; set; }

        public DateTimeOffset? CreatedTo { get; set; }
    }
}
