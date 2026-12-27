namespace Umbraco.Community.Cleanup.Analysis.Models
{
    public class AnalysisTotalsModel
    {
        public int ItemCount { get; set; }

        public long? TotalFileSize { get; set; }
    }

    public class AnalysisHistoryResponseModel
    {
        public List<AnalysisHistoryItemResponseModel> Items { get; set; } = new();
    }

    public class AnalysisHistoryItemResponseModel
    {
        public DateTimeOffset Finished { get; set; }

        public int ItemCount { get; set; }

        public int? Change { get; set; }

        public int RemovedCount { get; set; }

        public long? TotalFileSize { get; set; }
    }

    public class AnalysisHistoryStateResponseModel
    {
        public AnalysisPreviousResponseModel? Previous { get; set; }
    }

    public class AnalysisPreviousResponseModel
    {
        public DateTimeOffset Finished { get; set; }

        public int ItemCount { get; set; }

        public int RemovedCount { get; set; }
    }
}
