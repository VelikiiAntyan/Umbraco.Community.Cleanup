namespace Umbraco.Community.Cleanup.UnusedDataTypes.Models
{
    public class UnusedDataTypesPageResponseModel
    {
        public int Total { get; set; }

        public bool IsDeleteForbidden { get; set; }

        public List<UnusedDataTypeResponseModel> Items { get; set; } = new();
    }
}
