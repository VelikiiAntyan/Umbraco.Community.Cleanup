namespace Umbraco.Community.Cleanup.UnusedDataTypes.Models
{
    public class UnusedDataTypesFilterOptionsResponseModel
    {
        public List<DataTypeEditorOptionResponseModel> Editors { get; set; } = new();

        public List<FolderOptionResponseModel> Folders { get; set; } = new();

        public List<UserOptionResponseModel> Creators { get; set; } = new();
    }

    public class DataTypeEditorOptionResponseModel
    {
        public string Alias { get; set; } = string.Empty;

        public int Count { get; set; }
    }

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
