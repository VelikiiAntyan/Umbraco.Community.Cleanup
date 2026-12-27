namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    public class UnpublishedPagesFilterModel
    {
        public int? RootPageId { get; set; }

        public int? DocumentTypeId { get; set; }

        public UnpublishedPageState? State { get; set; }

        public int? CreatorId { get; set; }

        public DateTimeOffset? LastEditedFrom { get; set; }

        public DateTimeOffset? LastEditedTo { get; set; }

        public bool HidePagesWithPublishedPagesBelow { get; set; }
    }

    public enum UnpublishedPageState
    {
        NeverPublished,
        Unpublished
    }

    public enum UnpublishedPagesOrderBy
    {
        Name,
        RootPage,
        Type,
        State,
        Created,
        LastEdited,
        LastPublished,
        Unpublished,
        PagesBelow
    }
}
