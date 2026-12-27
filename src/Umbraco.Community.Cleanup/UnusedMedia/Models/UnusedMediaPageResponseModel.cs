namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class UnusedMediaPageResponseModel
    {
        public int Total { get; set; }

        public long TotalFileSize { get; set; }

        public List<UnusedMediaItemResponseModel> Items { get; set; } = new();
    }

    public class UnusedMediaItemResponseModel
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Icon { get; set; }

        public string? FileUrl { get; set; }

        public string? ThumbnailUrl { get; set; }

        public string? PreviewUrl { get; set; }

        public DateTimeOffset CreateDate { get; set; }

        public string? CreatorName { get; set; }

        public string FileType { get; set; } = string.Empty;

        public long? FileSize { get; set; }

        public bool UsedOnlyByTrashedItems { get; set; }
    }

    public class MediaTotalsRowModel
    {
        public int Total { get; set; }

        public long? TotalFileSize { get; set; }
    }

    public class MediaCandidateRowModel
    {
        public int Id { get; set; }

        public Guid UniqueId { get; set; }

        public string? Name { get; set; }

        public DateTime CreateDate { get; set; }

        public int? NodeUser { get; set; }

        public bool UsedOnlyByTrashedItems { get; set; }

        public string? FileType { get; set; }

        public long? FileSize { get; set; }
    }

    public class MediaDetailsRowModel
    {
        public int Id { get; set; }

        public string? Icon { get; set; }

        public string? Path { get; set; }
    }

    public class MediaOptionRowModel
    {
        public int ParentId { get; set; }

        public int? NodeUser { get; set; }

        public string? FileType { get; set; }

        public string? Path { get; set; }

        public int Total { get; set; }
    }

    public class MediaFolderRowModel
    {
        public int Id { get; set; }

        public string? Name { get; set; }
    }
}
