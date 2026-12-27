namespace Umbraco.Community.Cleanup.CodeScan
{
    public class CodeScanConfiguration
    {
        public const string ConfigurationName = "UmbracoCommunityCleanup:CodeScan";

        public List<string> Assemblies { get; set; } = new();
    }
}
