namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class MediaCodeTextsModel
    {
        public MediaUseKind Kind { get; set; }

        // The path of the file, the name of the DLL or the name of the setting
        public string Source { get; set; } = string.Empty;

        public HashSet<string> Texts { get; } = new(StringComparer.OrdinalIgnoreCase);
    }
}
