namespace Umbraco.Community.Cleanup.UnusedDataTypes.Models
{
    public class DeleteUnusedDataTypesRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class DeleteUnusedDataTypesResponseModel
    {
        public List<DeleteUnusedDataTypeResultModel> Results { get; set; } = new();
    }

    public class DeleteUnusedDataTypeResultModel
    {
        public Guid Id { get; set; }

        public string? Name { get; set; }

        public DeleteUnusedDataTypeStatus Status { get; set; }

        public string? Message { get; set; }
    }

    public enum DeleteUnusedDataTypeStatus
    {
        Deleted,
        NotFound,
        InUse,
        Protected,
        Failed
    }
}
