using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Events;
using Umbraco.Cms.Core.Notifications;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Sync;
using Umbraco.Community.Cleanup.Analysis.Models;

namespace Umbraco.Community.Cleanup.Analysis
{
    public class FirstAnalysisHandler : INotificationHandler<UmbracoApplicationStartedNotification>
    {
        private readonly IRuntimeState _runtimeState;
        private readonly IServerRoleAccessor _serverRoleAccessor;
        private readonly IAnalysisRunner _analysisRunner;
        private readonly IEnumerable<ICleanupAnalysis> _analyses;
        private readonly ILogger<FirstAnalysisHandler> _logger;

        public FirstAnalysisHandler(
            IRuntimeState runtimeState,
            IServerRoleAccessor serverRoleAccessor,
            IAnalysisRunner analysisRunner,
            IEnumerable<ICleanupAnalysis> analyses,
            ILogger<FirstAnalysisHandler> logger)
        {
            _runtimeState = runtimeState;
            _serverRoleAccessor = serverRoleAccessor;
            _analysisRunner = analysisRunner;
            _analyses = analyses;
            _logger = logger;
        }

        public void Handle(UmbracoApplicationStartedNotification notification)
        {
            if (_runtimeState.Level != RuntimeLevel.Run)
            {
                return;
            }

            try
            {
                List<string> names = _analyses
                    .Select(x => x.Name)
                    .ToList();

                _analysisRunner.MarkOwnRunsInterrupted(names);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Could not reset the state of analyses stopped by the last shutdown");
            }

            ServerRole serverRole = _serverRoleAccessor.CurrentServerRole;
            bool isMainServer = serverRole == ServerRole.Single || serverRole == ServerRole.SchedulingPublisher;
            if (isMainServer == false)
            {
                return;
            }

            foreach (ICleanupAnalysis analysis in _analyses)
            {
                try
                {
                    LastAnalysisModel? lastAnalysis = _analysisRunner.GetLastAnalysis(analysis.Name);
                    if (lastAnalysis != null)
                    {
                        continue;
                    }

                    _analysisRunner.Start(analysis);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "The first {analysis} analysis could not start", analysis.Name);
                }
            }
        }
    }
}
