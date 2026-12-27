namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    public class BrowsePermissionsModel
    {
        public bool IsSameForAllPages { get; set; }

        public bool CanBrowseAllPages { get; set; }

        public List<GroupBrowsePermissionsModel> Groups { get; set; } = new();
    }

    public class GroupBrowsePermissionsModel
    {
        public bool CanBrowseByDefault { get; set; }

        public Dictionary<int, bool> CanBrowseByPage { get; set; } = new();
    }
}
