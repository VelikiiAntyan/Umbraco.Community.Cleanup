namespace Umbraco.Community.Cleanup.UnusedProperties.Models
{
    public class UnusedPropertyUsesRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class UnusedPropertyUsesResponseModel
    {
        public DateTimeOffset? ChangedSince { get; set; }

        public List<UnusedPropertyUsesItemResponseModel> Items { get; set; } = new();

        public List<UnusedPropertyUsesTypeResponseModel> Types { get; set; } = new();
    }

    public class UnusedPropertyUsesItemResponseModel
    {
        public Guid Id { get; set; }

        public string Alias { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public Guid TypeId { get; set; }

        public string TypeName { get; set; } = string.Empty;

        public bool IsInUse { get; set; }

        public bool IsSkipped { get; set; }

        public bool IsForbidden { get; set; }

        public bool HasCustomEditor { get; set; }

        public int DirectItems { get; set; }

        public int AnalysisBlockItems { get; set; }

        public int ChangedBlockItems { get; set; }

        public bool HasValues { get; set; }

        public int TotalComposingTypes { get; set; }

        public List<string> ComposingTypes { get; set; } = new();
    }

    public class UnusedPropertyUsesTypeResponseModel
    {
        public Guid Id { get; set; }

        public int Items { get; set; }
    }

    public class DeleteUnusedPropertiesRequestModel
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class DeleteUnusedPropertiesResponseModel
    {
        public List<DeleteUnusedPropertyResultModel> Results { get; set; } = new();
    }

    public class DeleteUnusedPropertyResultModel
    {
        public Guid Id { get; set; }

        public string? Alias { get; set; }

        public string? TypeName { get; set; }

        public DeleteUnusedPropertyStatus Status { get; set; }

        public string? Message { get; set; }
    }

    public enum DeleteUnusedPropertyStatus
    {
        Removed,
        NotFound,
        InUse,
        Skipped,
        Forbidden,
        Failed
    }
}
