namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class UnusedMediaFilterOptionsResponseModel
    {
        public List<MediaFolderOptionResponseModel> Folders { get; set; } = new();

        public bool HasMoreFolders { get; set; }

        public List<MediaFileTypeOptionResponseModel> FileTypes { get; set; } = new();

        public List<AddedByOptionResponseModel> AddedBy { get; set; } = new();
    }

    public class MediaFolderOptionResponseModel
    {
        public int Id { get; set; }

        public string Path { get; set; } = string.Empty;

        public int Count { get; set; }
    }

    public class MediaFileTypeOptionResponseModel
    {
        public string Name { get; set; } = string.Empty;

        public int Count { get; set; }
    }

    public class AddedByOptionResponseModel
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Email { get; set; }

        public int Count { get; set; }
    }
}
