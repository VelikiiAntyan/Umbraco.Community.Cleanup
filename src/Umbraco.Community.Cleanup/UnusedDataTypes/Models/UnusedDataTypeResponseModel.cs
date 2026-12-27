namespace Umbraco.Community.Cleanup.UnusedDataTypes.Models
{
    public class UnusedDataTypeResponseModel
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string EditorAlias { get; set; } = string.Empty;

        public string? EditorUiAlias { get; set; }

        public string? FolderPath { get; set; }

        public DateTimeOffset CreateDate { get; set; }

        public string? CreatorName { get; set; }

        public DateTimeOffset? LastSaveDate { get; set; }

        public string? LastSaveUserName { get; set; }
    }
}
