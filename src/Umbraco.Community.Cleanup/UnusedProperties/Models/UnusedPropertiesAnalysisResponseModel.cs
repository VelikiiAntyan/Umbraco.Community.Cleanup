using Umbraco.Community.Cleanup.Analysis.Models;

namespace Umbraco.Community.Cleanup.UnusedProperties.Models
{
    public class UnusedPropertiesAnalysisResponseModel
    {
        public bool IsRunning { get; set; }

        public bool IsQueued { get; set; }

        public DateTimeOffset? RunningSince { get; set; }

        public bool LastRunFailed { get; set; }

        public bool LastRunInterrupted { get; set; }

        public DateTimeOffset? LastAnalysisStarted { get; set; }

        public DateTimeOffset? LastAnalysisFinished { get; set; }

        public AnalysisHistoryStateResponseModel? History { get; set; }

        public bool HasInMemoryModels { get; set; }

        public bool HasSourceCodeModels { get; set; }

        public bool IsDeliveryApiEnabled { get; set; }

        public List<UnusedPropertyKind> ForbiddenKinds { get; set; } = new();
    }
}
