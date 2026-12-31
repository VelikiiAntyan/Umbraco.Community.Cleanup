using Umbraco.Community.Cleanup.Filters.Models;

namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class UnusedMediaFilterOptionsResponseModel
    {
        public List<FolderOptionResponseModel> Folders { get; set; } = new();

        public bool HasMoreFolders { get; set; }

        public List<MediaFileTypeOptionResponseModel> FileTypes { get; set; } = new();

        public List<UserOptionResponseModel> AddedBy { get; set; } = new();
    }

    public class MediaFileTypeOptionResponseModel
    {
        public string Name { get; set; } = string.Empty;

        public int Count { get; set; }
    }
}
