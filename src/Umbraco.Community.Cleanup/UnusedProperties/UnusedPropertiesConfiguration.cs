namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public class UnusedPropertiesConfiguration
    {
        public const string ConfigurationName = "UmbracoCommunityCleanup:UnusedProperties";

        public List<string> SkipTabs { get; set; } = new();

        public List<string> SkipTypes { get; set; } = new();

        public List<string> SkipProperties { get; set; } = new();
    }
}
