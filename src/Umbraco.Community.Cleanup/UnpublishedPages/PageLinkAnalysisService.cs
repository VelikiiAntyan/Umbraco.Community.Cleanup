using System.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;

namespace Umbraco.Community.Cleanup.UnpublishedPages
{
    public interface IPageLinkAnalysisService
    {
        PageLinkAnalysisResponseModel GetStatus();

        LastAnalysisModel? GetLastAnalysis();

        void Start(string? timeZoneId);
    }

    public class PageLinkAnalysisService : IPageLinkAnalysisService, ICleanupAnalysis
    {
        public const string AnalysisName = "PageLinks";

        private const int _defaultPageAgeInYears = 1;
        private const int _commandTimeoutSeconds = 3600;

        private readonly IScopeProvider _scopeProvider;
        private readonly IAnalysisRunner _analysisRunner;
        private readonly IPageLinkReader _pageLinkReader;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly IServiceScopeFactory _serviceScopeFactory;
        private readonly ILogger<PageLinkAnalysisService> _logger;

        public PageLinkAnalysisService(
            IScopeProvider scopeProvider,
            IAnalysisRunner analysisRunner,
            IPageLinkReader pageLinkReader,
            IAnalysisHistoryService analysisHistoryService,
            IServiceScopeFactory serviceScopeFactory,
            ILogger<PageLinkAnalysisService> logger)
        {
            _scopeProvider = scopeProvider;
            _analysisRunner = analysisRunner;
            _pageLinkReader = pageLinkReader;
            _analysisHistoryService = analysisHistoryService;
            _serviceScopeFactory = serviceScopeFactory;
            _logger = logger;
        }

        public string Name => AnalysisName;

        public PageLinkAnalysisResponseModel GetStatus()
        {
            AnalysisStatusModel runStatus = _analysisRunner.GetStatus(Name);

            var status = new PageLinkAnalysisResponseModel
            {
                IsRunning = runStatus.IsRunning,
                IsQueued = runStatus.IsQueued,
                RunningSince = runStatus.RunningSince,
                LastRunFailed = runStatus.LastRunFailed,
                LastRunInterrupted = runStatus.LastRunInterrupted,
                LastAnalysisStarted = runStatus.LastAnalysisStarted,
                LastAnalysisFinished = runStatus.LastAnalysisFinished
            };

            return status;
        }

        public LastAnalysisModel? GetLastAnalysis()
        {
            LastAnalysisModel? lastAnalysis = _analysisRunner.GetLastAnalysis(Name);

            return lastAnalysis;
        }

        public void Start(string? timeZoneId)
        {
            _analysisRunner.Start(this, timeZoneId);
        }

        public void Analyze(AnalysisRunContext context)
        {
            CancellationToken cancellationToken = context.CancellationToken;
            var stopwatch = Stopwatch.StartNew();
            _logger.LogInformation("Page link analysis started");

            HashSet<(int PageId, int OwnerId)> links;
            int foundLinks;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                scope.Database.CommandTimeout = _commandTimeoutSeconds;

                List<PageLookupRowModel> pages = _pageLinkReader.ReadPages(scope, onlyUnpublishedPages: false);
                var finder = new PageReferenceFinder(pages);

                links = _pageLinkReader.FindLinks(scope, finder, null, cancellationToken);
                foundLinks = links.Count;

                HashSet<(int PageId, int OwnerId)> relations = _pageLinkReader.ReadRelations(scope);
                links.ExceptWith(relations);
            }

            var rows = new List<PageLinkTableModel>();
            foreach ((int pageId, int ownerId) in links)
            {
                rows.Add(new PageLinkTableModel { PageId = pageId, OwnerId = ownerId });
            }

            cancellationToken.ThrowIfCancellationRequested();

            using (IScope scope = _scopeProvider.CreateScope())
            {
                scope.Database.CommandTimeout = _commandTimeoutSeconds;

                string table = scope.SqlContext.SqlSyntax.GetQuotedTableName(PageLinkTableModel.TableName);
                scope.Database.Execute($"DELETE FROM {table}");
                scope.Database.BulkInsertRecords(rows);

                AnalysisTotalsModel totals = GetDefaultTotals(context);
                _analysisHistoryService.AddRecord(AnalysisName, totals);

                context.SaveFinished();

                scope.Complete();
            }

            _logger.LogInformation(
                "Page link analysis finished in {seconds} s: {foundLinks} links to pages in values, {savedLinks} of them without an Umbraco relation",
                Math.Round(stopwatch.Elapsed.TotalSeconds, 1),
                foundLinks,
                rows.Count);
        }

        private AnalysisTotalsModel GetDefaultTotals(AnalysisRunContext context)
        {
            DateTime lastDay = context.GetToday().AddYears(-_defaultPageAgeInYears);
            var filter = new UnpublishedPagesFilterModel
            {
                LastEditedTo = context.GetStartOfDay(lastDay.AddDays(1)),
                HidePagesWithPublishedPagesBelow = true
            };

            using (IServiceScope serviceScope = _serviceScopeFactory.CreateScope())
            {
                IUnpublishedPagesService unpublishedPagesService = serviceScope.ServiceProvider.GetRequiredService<IUnpublishedPagesService>();
                AnalysisTotalsModel totals = unpublishedPagesService.GetTotalsForAllUsers(filter);

                return totals;
            }
        }
    }
}
