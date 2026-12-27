namespace Umbraco.Community.Cleanup.UnusedDataTypes.Models
{
    public class DataTypeAuditRowModel
    {
        public int NodeId { get; set; }

        public int? UserId { get; set; }

        public DateTime Datestamp { get; set; }

        public string? LogHeader { get; set; }
    }

    public class DataTypeAuditModel
    {
        public Dictionary<int, DateTime> CreateDates { get; set; } = new();

        public Dictionary<int, DataTypeAuditRowModel> LastSaves { get; set; } = new();
    }
}
