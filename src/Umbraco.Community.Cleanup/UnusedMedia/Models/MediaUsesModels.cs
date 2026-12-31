namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class MediaUsesRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class MediaUsesResponseModel
    {
        public List<MediaUsesItemResponseModel> Items { get; set; } = new();
    }

    public class MediaUsesItemResponseModel
    {
        public Guid Id { get; set; }

        public string? Name { get; set; }

        public MediaUsesStatus Status { get; set; }

        public int TotalUses { get; set; }

        public bool IsMoveBlocked { get; set; }

        public List<MediaUseResponseModel> Uses { get; set; } = new();
    }

    public enum MediaUsesStatus
    {
        CanMove,
        InUse,
        NotListed,
        HasItemsBelow,
        NotFound,
        NotAllowed
    }

    public class MediaUseResponseModel
    {
        public MediaUseKind Kind { get; set; }

        public string Name { get; set; } = string.Empty;

        public bool IsTrashed { get; set; }
    }

    public enum MediaUseKind
    {
        Document,
        DocumentBlueprint,
        Media,
        Member,
        DictionaryItem,
        Table,
        File,
        Setting,
        User,
        UserGroup,
        DataType,
        ContentType,
        Other
    }

    public class MediaUseRowModel
    {
        public int MediaId { get; set; }

        public int? OwnerId { get; set; }

        public string? OwnerName { get; set; }

        public Guid? OwnerObjectType { get; set; }

        public bool? OwnerTrashed { get; set; }

        public string? Source { get; set; }

        public MediaUseKind SourceKind { get; set; } = MediaUseKind.Table;
    }

    public class MediaRelationUseRowModel : MediaUseRowModel
    {
        public bool IsDependency { get; set; }

        public string? RelationTypeAlias { get; set; }
    }

    public class MediaCheckRowModel
    {
        public int Id { get; set; }

        public Guid UniqueId { get; set; }

        public string? Name { get; set; }

        public bool Trashed { get; set; }

        public string? ContentTypeAlias { get; set; }

        public int? CandidateId { get; set; }

        public int ChildCount { get; set; }
    }
}
