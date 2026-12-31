namespace Umbraco.Community.Cleanup.Filters.Models
{
    public class FolderOptionResponseModel
    {
        public int Id { get; set; }

        public string Path { get; set; } = string.Empty;

        public int Count { get; set; }
    }

    public class UserOptionResponseModel
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Email { get; set; }

        public int Count { get; set; }
    }
}
