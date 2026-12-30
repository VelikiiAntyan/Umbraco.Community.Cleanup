using Umbraco.Community.Cleanup.Analysis.Models;

namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    public class PageLinkAnalysisResponseModel : AnalysisStatusModel
    {
        public AnalysisHistoryStateResponseModel? History { get; set; }
    }

    public class PageLookupRowModel
    {
        public int Id { get; set; }

        public Guid UniqueId { get; set; }

        public string? Path { get; set; }
    }

    public class PageLinkRowModel
    {
        public int PageId { get; set; }

        public int OwnerId { get; set; }
    }

    public class PageLinkOwnerRowModel
    {
        public int Id { get; set; }

        public string? Name { get; set; }

        public string? Path { get; set; }

        public Guid? ObjectType { get; set; }

        public bool Trashed { get; set; }
    }
}
