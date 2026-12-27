namespace Umbraco.Community.Cleanup.UnusedDataTypes.Models
{
    public class UnusedDataTypeRowModel
    {
        public int Id { get; set; }

        public Guid UniqueId { get; set; }

        public string? Name { get; set; }

        public int ParentId { get; set; }

        public int? CreatorId { get; set; }

        public DateTime CreateDate { get; set; }

        public string EditorAlias { get; set; } = string.Empty;

        public string? EditorUiAlias { get; set; }
    }
}
