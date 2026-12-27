namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class MediaLookupRowModel
    {
        public int Id { get; set; }

        public Guid UniqueId { get; set; }

        public string? Path { get; set; }
    }

    public class MediaFileModel
    {
        public int MediaId { get; set; }

        public string FileName { get; set; } = string.Empty;
    }

    public class MediaRelationRowModel
    {
        public int MediaId { get; set; }

        public int OwnerId { get; set; }
    }

    public class IdRangeRowModel
    {
        public int? FromId { get; set; }

        public int? ToId { get; set; }
    }
}
