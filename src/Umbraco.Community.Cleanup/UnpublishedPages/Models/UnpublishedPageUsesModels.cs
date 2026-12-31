namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    public class UnpublishedPageUsesRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class UnpublishedPageUsesResponseModel
    {
        public List<UnpublishedPageUsesItemResponseModel> Items { get; set; } = new();
    }

    public class UnpublishedPageUsesItemResponseModel
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public DeleteUnpublishedPageStatus? NotMovedStatus { get; set; }

        public int TotalUses { get; set; }

        public int PagesBelow { get; set; }

        public int PublishedPagesBelow { get; set; }

        public List<UnpublishedPageUseResponseModel> Uses { get; set; } = new();
    }

    public class UnpublishedPageUseResponseModel
    {
        public UnpublishedPageUseKind Kind { get; set; }

        public string Name { get; set; } = string.Empty;

        public bool IsTrashed { get; set; }
    }

    public enum UnpublishedPageUseKind
    {
        Document,
        DocumentBlueprint,
        Media,
        Member,
        DictionaryItem,
        Table,
        Setting,
        User,
        UserGroup,
        DataType,
        ContentType,
        Other
    }

    public class UnpublishedPageItemRowModel : PagePathRowModel
    {
        public Guid UniqueId { get; set; }

        public string? Name { get; set; }

        public string? ContentTypeAlias { get; set; }

        public bool Published { get; set; }

        public bool Trashed { get; set; }
    }

    public class UnpublishedPageUseRowModel
    {
        public int PageId { get; set; }

        public string? PagePath { get; set; }

        public int OwnerId { get; set; }

        public string? OwnerName { get; set; }

        public string? OwnerPath { get; set; }

        public Guid? OwnerObjectType { get; set; }

        public bool OwnerTrashed { get; set; }

        public bool IsDependency { get; set; }

        public string? RelationTypeAlias { get; set; }
    }

    public class BlockedPagesModel
    {
        public List<UnpublishedPageUseRowModel> UseRows { get; set; } = new();

        public HashSet<(int PageId, string Source, UnpublishedPageUseKind Kind)> SourceUses { get; set; } = new();

        public HashSet<int> UsedPages { get; set; } = new();

        public HashSet<int> PagesWithUsedPagesBelow { get; set; } = new();

        public HashSet<int> KeptPages { get; set; } = new();

        public HashSet<int> PagesWithKeptPagesBelow { get; set; } = new();

        public HashSet<int> ScheduledPages { get; set; } = new();

        public HashSet<int> PagesWithScheduledPagesBelow { get; set; } = new();

        public HashSet<int> MoveRefusedPages { get; set; } = new();
    }
}
