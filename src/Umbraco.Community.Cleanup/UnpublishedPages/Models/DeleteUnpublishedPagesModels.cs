namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    public class DeleteUnpublishedPagesRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class DeleteUnpublishedPagesResponseModel
    {
        public List<DeleteUnpublishedPageResultModel> Results { get; set; } = new();
    }

    public class DeleteUnpublishedPageResultModel
    {
        public Guid Id { get; set; }

        public string? Name { get; set; }

        public DeleteUnpublishedPageStatus Status { get; set; }

        public string? Message { get; set; }
    }

    public enum DeleteUnpublishedPageStatus
    {
        MovedToRecycleBin,
        NotFound,
        NotAnalyzed,
        NotAllowed,
        Skipped,
        Published,
        HasPublishedPagesBelow,
        HasUsedPagesBelow,
        InUse,
        Kept,
        HasKeptPagesBelow,
        Scheduled,
        HasScheduledPagesBelow,
        MoveRefused,
        ReferencedByTrashedItem,
        Failed
    }
}
