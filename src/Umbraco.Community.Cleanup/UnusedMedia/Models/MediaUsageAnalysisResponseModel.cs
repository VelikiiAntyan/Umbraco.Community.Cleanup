using Umbraco.Community.Cleanup.Analysis.Models;

namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class MediaUsageAnalysisResponseModel : AnalysisStatusModel
    {
        public AnalysisHistoryStateResponseModel? History { get; set; }
    }

    public class MediaUsageAnalysisModel
    {
        public int RunId { get; set; }

        public DateTime StartedUtc { get; set; }
    }
}
