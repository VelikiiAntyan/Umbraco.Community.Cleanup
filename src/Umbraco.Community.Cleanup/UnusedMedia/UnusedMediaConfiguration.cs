using Umbraco.Community.Cleanup.References;

namespace Umbraco.Community.Cleanup.UnusedMedia
{
    public class UnusedMediaConfiguration
    {
        public const string ConfigurationName = "UmbracoCommunityCleanup:UnusedMedia";

        public List<ExtraSourceConfiguration> ExtraSources { get; set; } = new();
    }
}
