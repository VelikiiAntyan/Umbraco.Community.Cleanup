namespace Umbraco.Community.Cleanup.Analysis.Models
{
    public class AnalysisStatusModel
    {
        public bool IsRunning { get; set; }

        public bool IsQueued { get; set; }

        public DateTimeOffset? RunningSince { get; set; }

        public bool LastRunFailed { get; set; }

        public bool LastRunInterrupted { get; set; }

        public DateTimeOffset? LastAnalysisStarted { get; set; }

        public DateTimeOffset? LastAnalysisFinished { get; set; }
    }

    public class LastAnalysisModel
    {
        public DateTime StartedUtc { get; set; }

        public DateTime FinishedUtc { get; set; }
    }

    public class AnalysisRunModel
    {
        public Guid Id { get; set; }

        public AnalysisRunState State { get; set; }

        public DateTime SinceUtc { get; set; }

        public DateTime HeartbeatUtc { get; set; }

        public string Server { get; set; } = string.Empty;
    }

    public enum AnalysisRunState
    {
        Queued,
        Running,
        Succeeded,
        Failed,
        Interrupted
    }
}
