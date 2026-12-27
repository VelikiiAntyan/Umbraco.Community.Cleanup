namespace Umbraco.Community.Cleanup.UnusedProperties.Models
{
    public class DirectValueCountRowModel
    {
        public int PropertyTypeId { get; set; }

        public int Items { get; set; }

        public DateTime? LastValueDate { get; set; }
    }

    public class BlockValueRowModel
    {
        public int NodeId { get; set; }

        public DateTime VersionDate { get; set; }

        public string? TextValue { get; set; }
    }

    public class ContentTypeItemCountRowModel
    {
        public int ContentTypeId { get; set; }

        public int Items { get; set; }
    }

    public class DictionaryValueRowModel
    {
        public string Key { get; set; } = string.Empty;

        public string? Value { get; set; }
    }
}
