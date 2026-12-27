using Umbraco.Community.Cleanup.References;

namespace Umbraco.Community.Cleanup.UnpublishedPages
{
    public class UnpublishedPagesConfiguration
    {
        public const string ConfigurationName = "UmbracoCommunityCleanup:UnpublishedPages";

        public List<string> SkipDocumentTypes { get; set; } = new();

        public List<string> KeepPagesWithValueIn { get; set; } = new();

        public List<ExtraSourceConfiguration> ExtraSources { get; set; } = new();
    }
}
