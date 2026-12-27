namespace Umbraco.Community.Cleanup.UnusedDictionaryItems.Models
{
    public class ExportUnusedDictionaryItemsRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class UnusedDictionaryItemsExportModel
    {
        public int ItemCount { get; set; }

        public byte[] Content { get; set; } = Array.Empty<byte>();
    }

    public class DeleteUnusedDictionaryItemsRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class DeleteUnusedDictionaryItemsResponseModel
    {
        public List<DeleteUnusedDictionaryItemResultModel> Results { get; set; } = new();
    }

    public class DeleteUnusedDictionaryItemResultModel
    {
        public Guid Id { get; set; }

        public string? Key { get; set; }

        public DeleteUnusedDictionaryItemStatus Status { get; set; }

        public string? Message { get; set; }
    }

    public enum DeleteUnusedDictionaryItemStatus
    {
        Deleted,
        NotFound,
        InUse,
        Failed
    }
}
