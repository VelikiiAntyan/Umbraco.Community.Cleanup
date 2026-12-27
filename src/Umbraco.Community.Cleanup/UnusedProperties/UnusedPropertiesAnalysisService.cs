using System.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public interface IUnusedPropertiesAnalysisService
    {
        UnusedPropertiesAnalysisResponseModel GetStatus();

        LastAnalysisModel? GetLastAnalysis();

        void Start();
    }

    public class UnusedPropertiesAnalysisService : IUnusedPropertiesAnalysisService, ICleanupAnalysis
    {
        public const string AnalysisName = "UnusedProperties";

        private const int _commandTimeoutSeconds = 3600;

        private readonly IScopeProvider _scopeProvider;
        private readonly IAnalysisRunner _analysisRunner;
        private readonly IPropertyValueReader _propertyValueReader;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly IServiceScopeFactory _serviceScopeFactory;
        private readonly ILogger<UnusedPropertiesAnalysisService> _logger;

        public UnusedPropertiesAnalysisService(
            IScopeProvider scopeProvider,
            IAnalysisRunner analysisRunner,
            IPropertyValueReader propertyValueReader,
            IAnalysisHistoryService analysisHistoryService,
            IServiceScopeFactory serviceScopeFactory,
            ILogger<UnusedPropertiesAnalysisService> logger)
        {
            _scopeProvider = scopeProvider;
            _analysisRunner = analysisRunner;
            _propertyValueReader = propertyValueReader;
            _analysisHistoryService = analysisHistoryService;
            _serviceScopeFactory = serviceScopeFactory;
            _logger = logger;
        }

        public string Name => AnalysisName;

        public UnusedPropertiesAnalysisResponseModel GetStatus()
        {
            AnalysisStatusModel runStatus = _analysisRunner.GetStatus(Name);

            var status = new UnusedPropertiesAnalysisResponseModel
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

        public void Start()
        {
            _analysisRunner.Start(this);
        }

        public void Analyze(AnalysisRunContext context)
        {
            CancellationToken cancellationToken = context.CancellationToken;
            var stopwatch = Stopwatch.StartNew();
            _logger.LogInformation("Unused properties analysis started");

            PropertySchema schema;
            Dictionary<int, DirectValueCountRowModel> directCounts;
            BlockValueCounter blockCounter;
            double directSeconds;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                scope.Database.CommandTimeout = _commandTimeoutSeconds;

                schema = PropertySchema.Read(scope);

                directCounts = _propertyValueReader.CountDirectValues(scope, schema, null);
                directSeconds = stopwatch.Elapsed.TotalSeconds;

                cancellationToken.ThrowIfCancellationRequested();

                blockCounter = _propertyValueReader.CountBlockValues(scope, schema, null, cancellationToken);
            }

            var rows = new List<PropertyValueCountTableModel>();
            foreach (PropertyTypeRowModel propertyType in schema.PropertyTypes)
            {
                DirectValueCountRowModel? directCount = directCounts.GetValueOrDefault(propertyType.Id);
                BlockValueCountModel? blockCount = blockCounter.Counts.GetValueOrDefault(propertyType.Id);

                var row = new PropertyValueCountTableModel
                {
                    PropertyTypeKey = propertyType.Key,
                    DirectItems = directCount?.Items ?? 0,
                    BlockItems = blockCount?.NodeIds.Count ?? 0,
                    LastValueDate = GetLastDate(directCount?.LastValueDate, blockCount?.LastValueDate)
                };

                rows.Add(row);
            }

            cancellationToken.ThrowIfCancellationRequested();

            using (IScope scope = _scopeProvider.CreateScope())
            {
                scope.Database.CommandTimeout = _commandTimeoutSeconds;

                string table = scope.SqlContext.SqlSyntax.GetQuotedTableName(PropertyValueCountTableModel.TableName);
                scope.Database.Execute($"DELETE FROM {table}");
                scope.Database.BulkInsertRecords(rows);

                AnalysisTotalsModel totals = GetDefaultTotals();
                _analysisHistoryService.AddRecord(AnalysisName, totals);

                context.SaveFinished();

                scope.Complete();
            }

            int directPropertyTypes = rows.Count(x => x.DirectItems > 0);
            int blockPropertyTypes = rows.Count(x => x.BlockItems > 0);

            _logger.LogInformation(
                "Unused properties analysis finished in {seconds} s (direct values {directSeconds} s): {propertyTypes} property types, {directPropertyTypes} with direct values, {blockPropertyTypes} with values in blocks, {blocks} blocks, {blockValues} block values, {nestedValues} nested values, {unknownTypes} blocks of unknown types",
                Math.Round(stopwatch.Elapsed.TotalSeconds, 1),
                Math.Round(directSeconds, 1),
                rows.Count,
                directPropertyTypes,
                blockPropertyTypes,
                blockCounter.Blocks,
                blockCounter.Values,
                blockCounter.NestedValues,
                blockCounter.UnknownTypes);
        }

        private AnalysisTotalsModel GetDefaultTotals()
        {
            var filter = new UnusedPropertiesFilterModel();
            using (IServiceScope serviceScope = _serviceScopeFactory.CreateScope())
            {
                IUnusedPropertiesService unusedPropertiesService = serviceScope.ServiceProvider.GetRequiredService<IUnusedPropertiesService>();
                AnalysisTotalsModel totals = unusedPropertiesService.GetTotals(filter);

                return totals;
            }
        }

        private static DateTime? GetLastDate(DateTime? first, DateTime? second)
        {
            if (first == null)
            {
                return second;
            }

            if (second == null || first.Value >= second.Value)
            {
                return first;
            }

            return second;
        }
    }
}
