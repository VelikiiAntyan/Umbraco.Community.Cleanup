namespace Umbraco.Community.Cleanup.Settings.Models
{
    public class CleanupSettingsResponseModel
    {
        public List<CleanupSettingResponseModel> Settings { get; set; } = new();

        public List<string> UnknownNames { get; set; } = new();

        public bool DisableDeleteWhenReferenced { get; set; }
    }

    public class CleanupSettingResponseModel
    {
        public string Name { get; set; } = string.Empty;

        public bool HasWrongForm { get; set; }

        public List<CleanupSettingValueResponseModel> Values { get; set; } = new();
    }

    public class CleanupSettingValueResponseModel
    {
        public string Text { get; set; } = string.Empty;

        public CleanupSettingProblem? Problem { get; set; }
    }

    public enum CleanupSettingProblem
    {
        UnknownFormat,
        ColumnNotFound,
        DocumentTypeNotFound,
        PagePropertyNotFound,
        AssemblyNotFound,
        TabNotFound,
        TypeNotFound,
        PropertyNotFound
    }
}
