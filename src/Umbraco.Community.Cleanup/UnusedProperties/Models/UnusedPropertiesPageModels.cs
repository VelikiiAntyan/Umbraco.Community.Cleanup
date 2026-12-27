namespace Umbraco.Community.Cleanup.UnusedProperties.Models
{
    public class UnusedPropertiesFilterModel
    {
        public UnusedPropertyKind? Kind { get; set; }

        public Guid? TypeId { get; set; }

        public string? EditorAlias { get; set; }

        public bool? HasValues { get; set; } = false;

        public bool HideCustomEditor { get; set; } = true;
    }

    public enum UnusedPropertiesOrderBy
    {
        Name,
        Type,
        Kind,
        TabGroup,
        DataType,
        Items,
        LastValue
    }

    public class UnusedPropertiesPageResponseModel
    {
        public int Total { get; set; }

        public List<UnusedPropertyResponseModel> Items { get; set; } = new();
    }

    public class UnusedPropertyResponseModel
    {
        public Guid Id { get; set; }

        public string Alias { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public Guid TypeId { get; set; }

        public string TypeAlias { get; set; } = string.Empty;

        public string TypeName { get; set; } = string.Empty;

        public string? TypeIcon { get; set; }

        public UnusedPropertyKind Kind { get; set; }

        public int ComposingTypes { get; set; }

        public string? TabName { get; set; }

        public string? GroupName { get; set; }

        public string DataTypeName { get; set; } = string.Empty;

        public string EditorAlias { get; set; } = string.Empty;

        public int DirectItems { get; set; }

        public int BlockItems { get; set; }

        public DateTimeOffset? LastValueDate { get; set; }

        public bool HasValues { get; set; }

        public bool HasCustomEditor { get; set; }
    }

    public class UnusedPropertiesFilterOptionsResponseModel
    {
        public List<UnusedPropertyKindOptionResponseModel> Kinds { get; set; } = new();

        public List<UnusedPropertyTypeOptionResponseModel> Types { get; set; } = new();

        public List<UnusedPropertyEditorOptionResponseModel> Editors { get; set; } = new();

        public List<UnusedPropertyHasValuesOptionResponseModel> HasValues { get; set; } = new();
    }

    public class UnusedPropertyKindOptionResponseModel
    {
        public UnusedPropertyKind Kind { get; set; }

        public int Count { get; set; }
    }

    public class UnusedPropertyEditorOptionResponseModel
    {
        public string Alias { get; set; } = string.Empty;

        public int Count { get; set; }
    }

    public class UnusedPropertyHasValuesOptionResponseModel
    {
        public bool HasValues { get; set; }

        public int Count { get; set; }
    }

    public class UnusedPropertyTypeOptionResponseModel
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Alias { get; set; } = string.Empty;

        public int Count { get; set; }
    }

    public class UnusedPropertyCandidateModel
    {
        public PropertyTypeRowModel PropertyType { get; set; } = new();

        public ContentTypeRowModel ContentType { get; set; } = new();

        public UnusedPropertyKind Kind { get; set; }

        public DataTypeRowModel? DataType { get; set; }

        public string Name { get; set; } = string.Empty;

        public string TypeName { get; set; } = string.Empty;

        public string? TabName { get; set; }

        public string? GroupName { get; set; }

        public string? TabGroup { get; set; }

        public int ComposingTypes { get; set; }

        public PropertyValueCountTableModel Count { get; set; } = new();

        public bool HasValues { get; set; }

        public bool HasCustomEditor { get; set; }
    }
}
