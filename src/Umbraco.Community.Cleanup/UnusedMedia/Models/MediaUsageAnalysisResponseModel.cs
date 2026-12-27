using Umbraco.Community.Cleanup.Analysis.Models;

namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    public class MediaUsageAnalysisResponseModel
    {
        public bool IsRunning { get; set; }

        public bool IsQueued { get; set; }

        public DateTimeOffset? RunningSince { get; set; }

        public bool LastRunFailed { get; set; }

        public bool LastRunInterrupted { get; set; }

        public DateTimeOffset? LastAnalysisStarted { get; set; }

        public DateTimeOffset? LastAnalysisFinished { get; set; }

        public AnalysisHistoryStateResponseModel? History { get; set; }
    }

    public class MediaUsageAnalysisModel
    {
        public int RunId { get; set; }

        public DateTime StartedUtc { get; set; }
    }
}
