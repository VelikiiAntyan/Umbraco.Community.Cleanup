using Umbraco.Community.Cleanup.Filters.Models;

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
}
