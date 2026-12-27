namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    public class UnpublishedPagesFilterOptionsResponseModel
    {
        public List<RootPageOptionResponseModel> RootPages { get; set; } = new();

        public List<DocumentTypeOptionResponseModel> DocumentTypes { get; set; } = new();

        public List<PageStateOptionResponseModel> States { get; set; } = new();

        public List<PageUserOptionResponseModel> Creators { get; set; } = new();
    }

    public class RootPageOptionResponseModel
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public int Count { get; set; }
    }

    public class DocumentTypeOptionResponseModel
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Alias { get; set; } = string.Empty;

        public int Count { get; set; }
    }

    public class PageStateOptionResponseModel
    {
        public UnpublishedPageState State { get; set; }

        public int Count { get; set; }
    }

    public class PageUserOptionResponseModel
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Email { get; set; }

        public int Count { get; set; }
    }

    public class DocumentTypeOptionRowModel
    {
        public int Id { get; set; }

        public string? Name { get; set; }

        public string? Alias { get; set; }
    }

    public class UnpublishedPageOptionRowModel : PagePathRowModel
    {
        public int ContentTypeId { get; set; }

        public int? NodeUser { get; set; }

        public DateTime VersionDate { get; set; }

        public int? WasPublished { get; set; }
    }
}
