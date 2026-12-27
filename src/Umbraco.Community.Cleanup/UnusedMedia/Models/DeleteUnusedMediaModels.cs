namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class DeleteUnusedMediaRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class DeleteUnusedMediaResponseModel
    {
        public List<DeleteUnusedMediaResultModel> Results { get; set; } = new();
    }

    public class DeleteUnusedMediaResultModel
    {
        public Guid Id { get; set; }

        public string? Name { get; set; }

        public DeleteUnusedMediaStatus Status { get; set; }

        public string? Message { get; set; }
    }

    public enum DeleteUnusedMediaStatus
    {
        MovedToRecycleBin,
        NotFound,
        NotAllowed,
        NotListed,
        HasItemsBelow,
        InUse,
        MoveRefused,
        ReferencedByTrashedItem,
        Failed
    }
}
