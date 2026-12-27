namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    public class UnpublishedPagesPageResponseModel
    {
        public int Total { get; set; }

        public List<UnpublishedPageResponseModel> Items { get; set; } = new();
    }

    public class UnpublishedPageResponseModel
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Icon { get; set; }

        public string? RootPageName { get; set; }

        public string? TypeName { get; set; }

        public UnpublishedPageState State { get; set; }

        public DateTimeOffset CreateDate { get; set; }

        public string? CreatorName { get; set; }

        public DateTimeOffset? LastEditDate { get; set; }

        public string? LastEditUserName { get; set; }

        public DateTimeOffset? LastPublishDate { get; set; }

        public string? LastPublishUserName { get; set; }

        public DateTimeOffset? UnpublishDate { get; set; }

        public string? UnpublishUserName { get; set; }

        public int PagesBelow { get; set; }

        public bool HasPublishedPagesBelow { get; set; }
    }

    public class PagePathRowModel
    {
        public int Id { get; set; }

        public string? Path { get; set; }
    }

    public class RootPageRowModel
    {
        public int Id { get; set; }

        public string? Name { get; set; }
    }

    public class PageBelowRowModel : PagePathRowModel
    {
        public bool Published { get; set; }
    }

    public class PagesBelowModel
    {
        public int Total { get; set; }

        public int Published { get; set; }
    }

    public class PagesBelowRowModel : PagesBelowModel
    {
        public int Id { get; set; }
    }

    public class UnpublishedPageDetailsRowModel
    {
        public int Id { get; set; }

        public Guid UniqueId { get; set; }

        public string? Name { get; set; }

        public DateTime CreateDate { get; set; }

        public int? NodeUser { get; set; }

        public string? Icon { get; set; }

        public string? TypeName { get; set; }

        public DateTime? LastEditDate { get; set; }

        public int? LastEditUserId { get; set; }
    }

    public class UnpublishedPageAuditRowModel
    {
        public int NodeId { get; set; }

        public int? UserId { get; set; }

        public DateTime Datestamp { get; set; }
    }

    public class UnpublishedPagePublishRowModel
    {
        public int NodeId { get; set; }

        public int? UserId { get; set; }

        public DateTime VersionDate { get; set; }
    }
}
