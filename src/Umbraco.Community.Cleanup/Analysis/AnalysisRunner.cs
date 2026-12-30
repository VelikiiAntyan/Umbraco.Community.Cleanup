using System.Globalization;
using System.Text.Json;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core.Scoping;
using Umbraco.Cms.Core.Services;
using Umbraco.Community.Cleanup.Analysis.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.Analysis
{
    public interface ICleanupAnalysis
    {
        string Name { get; }

        void Analyze(AnalysisRunContext context);
    }

    public interface IAnalysisRunner
    {
        AnalysisStatusModel GetStatus(string name);

        LastAnalysisModel? GetLastAnalysis(string name);

        void Start(ICleanupAnalysis analysis, string? timeZoneId = null);

        void MarkOwnRunsInterrupted(IEnumerable<string> names);
    }

    public class AnalysisRunContext
    {
        private readonly TimeZoneInfo _timeZone;
        private readonly Action _saveFinished;
        private readonly Action _throwIfTakenOver;

        public AnalysisRunContext(TimeZoneInfo timeZone, CancellationToken cancellationToken, Action saveFinished, Action throwIfTakenOver)
        {
            _timeZone = timeZone;
            CancellationToken = cancellationToken;
            _saveFinished = saveFinished;
            _throwIfTakenOver = throwIfTakenOver;
        }

        public CancellationToken CancellationToken { get; }

        public void SaveFinished()
        {
            _saveFinished();
        }

        public void ThrowIfTakenOver()
        {
            _throwIfTakenOver();
        }

        public DateTime GetToday()
        {
            DateTime now = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, _timeZone);
            DateTime today = DateTime.SpecifyKind(now.Date, DateTimeKind.Unspecified);

            return today;
        }

        public DateTimeOffset GetStartOfDay(DateTime day)
        {
            TimeSpan utcOffset = _timeZone.GetUtcOffset(day);
            var startOfDay = new DateTimeOffset(day, utcOffset);

            return startOfDay;
        }
    }

    public class AnalysisRunner : IAnalysisRunner, IDisposable
    {
        private const string _keyPrefix = "Umbraco.Community.Cleanup.";
        private const string _startedKeySuffix = ".AnalysisStarted";
        private const string _finishedKeySuffix = ".AnalysisFinished";
        private const string _runKeySuffix = ".AnalysisRun";
        private const string _dateFormat = "O";

        private static readonly TimeSpan _heartbeatInterval = TimeSpan.FromSeconds(30);
        private static readonly TimeSpan _staleAfter = TimeSpan.FromMinutes(2);

        private readonly object _lock = new();
        private readonly Queue<ActiveAnalysis> _queue = new();
        private readonly Dictionary<string, ActiveAnalysis> _activeAnalyses = new();
        private readonly ICoreScopeProvider _coreScopeProvider;
        private readonly IKeyValueService _keyValueService;
        private readonly IHostApplicationLifetime _hostApplicationLifetime;
        private readonly ILogger<AnalysisRunner> _logger;
        private readonly string _serverName;

        private bool _isWorking;
        private Timer? _heartbeatTimer;

        public AnalysisRunner(
            ICoreScopeProvider coreScopeProvider,
            IKeyValueService keyValueService,
            IHostApplicationLifetime hostApplicationLifetime,
            ILogger<AnalysisRunner> logger)
        {
            _coreScopeProvider = coreScopeProvider;
            _keyValueService = keyValueService;
            _hostApplicationLifetime = hostApplicationLifetime;
            _logger = logger;
            _serverName = Environment.MachineName + "|" + AppContext.BaseDirectory;
        }

        public AnalysisStatusModel GetStatus(string name)
        {
            AnalysisRunModel? run = ReadRun(name);
            LastAnalysisModel? lastAnalysis = GetLastAnalysis(name);

            bool isActiveHere;
            lock (_lock)
            {
                isActiveHere = _activeAnalyses.ContainsKey(name);
            }

            var status = new AnalysisStatusModel();
            if (run != null)
            {
                bool hasFinished = HasFinished(run, lastAnalysis);
                bool isActive = IsActive(run) && hasFinished == false;
                bool isStale = isActive && isActiveHere == false && IsStale(run);
                if (isActive && isStale == false)
                {
                    status.IsRunning = run.State == AnalysisRunState.Running;
                    status.IsQueued = run.State == AnalysisRunState.Queued;
                    status.RunningSince = AsUtcOffset(run.SinceUtc);
                }

                status.LastRunFailed = run.State == AnalysisRunState.Failed;
                bool isInterrupted = run.State == AnalysisRunState.Interrupted && hasFinished == false;
                status.LastRunInterrupted = isInterrupted || isStale;
            }

            if (lastAnalysis != null)
            {
                status.LastAnalysisStarted = AsUtcOffset(lastAnalysis.StartedUtc);
                status.LastAnalysisFinished = AsUtcOffset(lastAnalysis.FinishedUtc);
            }

            return status;
        }

        public LastAnalysisModel? GetLastAnalysis(string name)
        {
            string? started = _keyValueService.GetValue(_keyPrefix + name + _startedKeySuffix);
            string? finished = _keyValueService.GetValue(_keyPrefix + name + _finishedKeySuffix);
            if (string.IsNullOrEmpty(started) || string.IsNullOrEmpty(finished))
            {
                return null;
            }

            var lastAnalysis = new LastAnalysisModel
            {
                StartedUtc = DateTime.Parse(started, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind),
                FinishedUtc = DateTime.Parse(finished, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind)
            };

            return lastAnalysis;
        }

        public void Start(ICleanupAnalysis analysis, string? timeZoneId = null)
        {
            TimeZoneInfo timeZone = FindTimeZone(timeZoneId);

            lock (_lock)
            {
                if (_activeAnalyses.ContainsKey(analysis.Name))
                {
                    return;
                }

                DateTime now = DateTime.UtcNow;
                var queuedRun = new AnalysisRunModel
                {
                    Id = Guid.NewGuid(),
                    State = AnalysisRunState.Queued,
                    SinceUtc = now,
                    HeartbeatUtc = now,
                    Server = _serverName
                };

                bool isReserved = TryReserveRun(analysis.Name, queuedRun);
                if (isReserved == false)
                {
                    return;
                }

                var activeAnalysis = new ActiveAnalysis
                {
                    Analysis = analysis,
                    RunId = queuedRun.Id,
                    TimeZone = timeZone,
                    Cancellation = CancellationTokenSource.CreateLinkedTokenSource(_hostApplicationLifetime.ApplicationStopping)
                };

                _activeAnalyses.Add(analysis.Name, activeAnalysis);
                _queue.Enqueue(activeAnalysis);

                if (_isWorking == false)
                {
                    _isWorking = true;

                    // Without the context of the request, which can have an open database scope
                    using (ExecutionContext.SuppressFlow())
                    {
                        _heartbeatTimer ??= new Timer(WriteHeartbeats, null, _heartbeatInterval, _heartbeatInterval);
                        Task.Run(Work);
                    }
                }
            }
        }

        public void MarkOwnRunsInterrupted(IEnumerable<string> names)
        {
            foreach (string name in names)
            {
                lock (_lock)
                {
                    if (_activeAnalyses.ContainsKey(name))
                    {
                        continue;
                    }

                    using (ICoreScope scope = _coreScopeProvider.CreateCoreScope(autoComplete: true))
                    {
                        scope.EagerWriteLock(UmbracoConstants.Locks.KeyValues);

                        AnalysisRunModel? run = ReadRun(name);
                        bool isOwnActiveRun = run != null && IsActive(run) && run.Server == _serverName;
                        if (isOwnActiveRun == false)
                        {
                            continue;
                        }

                        run!.State = AnalysisRunState.Interrupted;
                        WriteRun(name, run);
                    }
                }
            }
        }

        public void Dispose()
        {
            _heartbeatTimer?.Dispose();
        }

        private void Work()
        {
            while (true)
            {
                ActiveAnalysis activeAnalysis;
                lock (_lock)
                {
                    if (_queue.Count == 0)
                    {
                        _isWorking = false;
                        _heartbeatTimer?.Dispose();
                        _heartbeatTimer = null;
                        return;
                    }

                    activeAnalysis = _queue.Dequeue();
                }

                Run(activeAnalysis);
            }
        }

        private void Run(ActiveAnalysis activeAnalysis)
        {
            string name = activeAnalysis.Analysis.Name;
            DateTime startedUtc = DateTime.UtcNow;
            var run = new AnalysisRunModel
            {
                Id = activeAnalysis.RunId,
                State = AnalysisRunState.Running,
                SinceUtc = startedUtc,
                HeartbeatUtc = startedUtc,
                Server = _serverName
            };

            var context = new AnalysisRunContext(
                activeAnalysis.TimeZone,
                activeAnalysis.Cancellation.Token,
                () => SaveFinished(name, activeAnalysis.RunId, startedUtc),
                () => ThrowIfTakenOver(name, activeAnalysis.RunId));

            AnalysisRunState state;
            try
            {
                lock (_lock)
                {
                    SaveOwnRun(name, run);
                }

                activeAnalysis.Analysis.Analyze(context);
                state = AnalysisRunState.Succeeded;
            }
            catch (AnalysisTakenOverException)
            {
                state = AnalysisRunState.Interrupted;
                _logger.LogWarning("The {analysis} analysis stopped because its run was taken over", name);
            }
            catch (OperationCanceledException)
            {
                state = AnalysisRunState.Interrupted;
                _logger.LogInformation("The {analysis} analysis was stopped", name);
            }
            catch (Exception ex)
            {
                state = AnalysisRunState.Failed;
                _logger.LogError(ex, "The {analysis} analysis failed", name);
            }

            run.State = state;
            run.HeartbeatUtc = DateTime.UtcNow;

            lock (_lock)
            {
                try
                {
                    SaveOwnRun(name, run);
                }
                catch (AnalysisTakenOverException)
                {
                    _logger.LogInformation("The state of the {analysis} analysis was not saved, its run was taken over", name);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Could not save the state of the {analysis} analysis", name);
                }

                _activeAnalyses.Remove(name);
                activeAnalysis.Cancellation.Dispose();
            }
        }

        private void SaveFinished(string name, Guid runId, DateTime startedUtc)
        {
            string started = startedUtc.ToString(_dateFormat, CultureInfo.InvariantCulture);
            string finished = DateTime.UtcNow.ToString(_dateFormat, CultureInfo.InvariantCulture);
            using (ICoreScope scope = _coreScopeProvider.CreateCoreScope())
            {
                ReadOwnRun(scope, name, runId);

                _keyValueService.SetValue(_keyPrefix + name + _startedKeySuffix, started);
                _keyValueService.SetValue(_keyPrefix + name + _finishedKeySuffix, finished);

                scope.Complete();
            }
        }

        private void ThrowIfTakenOver(string name, Guid runId)
        {
            using (ICoreScope scope = _coreScopeProvider.CreateCoreScope(autoComplete: true))
            {
                ReadOwnRun(scope, name, runId);
            }
        }

        private void WriteHeartbeats(object? state)
        {
            List<ActiveAnalysis> activeAnalyses;
            lock (_lock)
            {
                activeAnalyses = _activeAnalyses.Values.ToList();
            }

            foreach (ActiveAnalysis activeAnalysis in activeAnalyses)
            {
                string name = activeAnalysis.Analysis.Name;
                lock (_lock)
                {
                    ActiveAnalysis? currentAnalysis = _activeAnalyses.GetValueOrDefault(name);
                    bool isStopped = currentAnalysis != activeAnalysis || activeAnalysis.Cancellation.IsCancellationRequested;
                    if (isStopped)
                    {
                        continue;
                    }

                    try
                    {
                        WriteHeartbeat(name, activeAnalysis.RunId);
                    }
                    catch (AnalysisTakenOverException)
                    {
                        _logger.LogWarning("The run of the {analysis} analysis was taken over, stopping it here", name);
                        activeAnalysis.Cancellation.Cancel();
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "Could not save the state of the {analysis} analysis", name);
                    }
                }
            }
        }

        private void WriteHeartbeat(string name, Guid runId)
        {
            using (ICoreScope scope = _coreScopeProvider.CreateCoreScope())
            {
                AnalysisRunModel run = ReadOwnRun(scope, name, runId);
                run.HeartbeatUtc = DateTime.UtcNow;
                WriteRun(name, run);

                scope.Complete();
            }
        }

        private bool TryReserveRun(string name, AnalysisRunModel queuedRun)
        {
            using (ICoreScope scope = _coreScopeProvider.CreateCoreScope())
            {
                scope.EagerWriteLock(UmbracoConstants.Locks.KeyValues);

                AnalysisRunModel? run = ReadRun(name);
                LastAnalysisModel? lastAnalysis = GetLastAnalysis(name);
                bool isActiveElsewhere = run != null && IsActive(run) && HasFinished(run, lastAnalysis) == false && IsStale(run) == false;
                if (isActiveElsewhere)
                {
                    return false;
                }

                WriteRun(name, queuedRun);

                scope.Complete();
            }

            return true;
        }

        private void SaveOwnRun(string name, AnalysisRunModel run)
        {
            using (ICoreScope scope = _coreScopeProvider.CreateCoreScope())
            {
                ReadOwnRun(scope, name, run.Id);
                WriteRun(name, run);

                scope.Complete();
            }
        }

        private AnalysisRunModel ReadOwnRun(ICoreScope scope, string name, Guid runId)
        {
            scope.EagerWriteLock(UmbracoConstants.Locks.KeyValues);

            AnalysisRunModel? run = ReadRun(name);
            bool isOwnActiveRun = run != null && run.Id == runId && IsActive(run);
            if (isOwnActiveRun == false)
            {
                throw new AnalysisTakenOverException();
            }

            return run!;
        }

        private AnalysisRunModel? ReadRun(string name)
        {
            string? value = _keyValueService.GetValue(_keyPrefix + name + _runKeySuffix);
            if (string.IsNullOrEmpty(value))
            {
                return null;
            }

            try
            {
                AnalysisRunModel? run = JsonSerializer.Deserialize<AnalysisRunModel>(value);

                return run;
            }
            catch (JsonException ex)
            {
                _logger.LogWarning(ex, "Could not read the state of the {analysis} analysis", name);

                return null;
            }
        }

        private void WriteRun(string name, AnalysisRunModel run)
        {
            string value = JsonSerializer.Serialize(run);
            _keyValueService.SetValue(_keyPrefix + name + _runKeySuffix, value);
        }

        private static TimeZoneInfo FindTimeZone(string? timeZoneId)
        {
            if (string.IsNullOrEmpty(timeZoneId))
            {
                return TimeZoneInfo.Local;
            }

            bool isFound = TimeZoneInfo.TryFindSystemTimeZoneById(timeZoneId, out TimeZoneInfo? timeZone);
            if (isFound == false)
            {
                return TimeZoneInfo.Local;
            }

            return timeZone!;
        }

        private static bool IsActive(AnalysisRunModel run)
        {
            bool isActive = run.State == AnalysisRunState.Queued || run.State == AnalysisRunState.Running;

            return isActive;
        }

        private static bool HasFinished(AnalysisRunModel run, LastAnalysisModel? lastAnalysis)
        {
            bool hasFinished = lastAnalysis != null && lastAnalysis.StartedUtc == run.SinceUtc;

            return hasFinished;
        }

        private static bool IsStale(AnalysisRunModel run)
        {
            bool isStale = DateTime.UtcNow - run.HeartbeatUtc > _staleAfter;

            return isStale;
        }

        private static DateTimeOffset AsUtcOffset(DateTime value)
        {
            DateTime utcValue = DateTime.SpecifyKind(value, DateTimeKind.Utc);
            var offset = new DateTimeOffset(utcValue);

            return offset;
        }

        private class ActiveAnalysis
        {
            public required ICleanupAnalysis Analysis { get; init; }

            public required Guid RunId { get; init; }

            public required TimeZoneInfo TimeZone { get; init; }

            public required CancellationTokenSource Cancellation { get; init; }
        }

        private class AnalysisTakenOverException : Exception
        {
        }
    }
}
