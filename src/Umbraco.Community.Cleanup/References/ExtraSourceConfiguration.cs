namespace Umbraco.Community.Cleanup.References
{
    public class ExtraSourceConfiguration
    {
        public string Table { get; set; } = string.Empty;

        public string Column { get; set; } = string.Empty;

        public string? Format { get; set; } = nameof(ExtraSourceFormat.Text);
    }

    public enum ExtraSourceFormat
    {
        Text,
        Id
    }
}
