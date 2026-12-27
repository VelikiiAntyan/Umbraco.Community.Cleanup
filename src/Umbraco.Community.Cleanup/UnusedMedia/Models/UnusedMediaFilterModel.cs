namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class UnusedMediaFilterModel
    {
        public DateTimeOffset? AddedFrom { get; set; }

        public DateTimeOffset? AddedTo { get; set; }

        public int? AddedById { get; set; }

        public int? FolderId { get; set; }

        public string? FileType { get; set; }

        public bool HideUsedOnlyByTrashedItems { get; set; }
    }

    public enum UnusedMediaOrderBy
    {
        Name,
        FileType,
        FileSize,
        DateAdded,
        AddedBy
    }
}
