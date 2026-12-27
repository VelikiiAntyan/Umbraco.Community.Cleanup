namespace Umbraco.Community.Cleanup.UnusedProperties.Models
{
    public class PropertyTypeRowModel
    {
        public int Id { get; set; }

        public Guid Key { get; set; }

        public string Alias { get; set; } = string.Empty;

        public string? Name { get; set; }

        public int ContentTypeId { get; set; }

        public int DataTypeId { get; set; }

        public int? PropertyTypeGroupId { get; set; }
    }

    public class ContentTypeRowModel
    {
        public int Id { get; set; }

        public Guid Key { get; set; }

        public string Alias { get; set; } = string.Empty;

        public string? Name { get; set; }

        public string? Icon { get; set; }

        public bool IsElement { get; set; }

        public Guid NodeObjectType { get; set; }
    }

    public class PropertyGroupRowModel
    {
        public int Id { get; set; }

        public int ContentTypeId { get; set; }

        public string? Alias { get; set; }

        public string? Name { get; set; }

        public int Type { get; set; }
    }

    public class DataTypeRowModel
    {
        public int Id { get; set; }

        public string? Name { get; set; }

        public string EditorAlias { get; set; } = string.Empty;

        public string? EditorUiAlias { get; set; }

        public string? Config { get; set; }
    }

    public class CompositionRowModel
    {
        public int ParentContentTypeId { get; set; }

        public int ChildContentTypeId { get; set; }
    }

    public enum UnusedPropertyKind
    {
        Document,
        Element,
        Media,
        Member
    }
}
