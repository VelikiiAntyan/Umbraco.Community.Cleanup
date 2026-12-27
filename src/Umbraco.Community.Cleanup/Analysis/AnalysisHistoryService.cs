using Microsoft.Extensions.Logging;
using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Analysis.Models;

namespace Umbraco.Community.Cleanup.Analysis
{
    public interface IAnalysisHistoryService
    {
        void AddRecord(string analysisName, AnalysisTotalsModel totals);

        void AddRemovedItems(string analysisName, int removedCount);

        AnalysisHistoryStateResponseModel? GetState(string analysisName);

        AnalysisHistoryResponseModel GetHistory(string analysisName);
    }

    public class AnalysisHistoryService : IAnalysisHistoryService
    {
        private readonly IScopeProvider _scopeProvider;
        private readonly ILogger<AnalysisHistoryService> _logger;

        public AnalysisHistoryService(IScopeProvider scopeProvider, ILogger<AnalysisHistoryService> logger)
        {
            _scopeProvider = scopeProvider;
            _logger = logger;
        }

        public void AddRecord(string analysisName, AnalysisTotalsModel totals)
        {
            var record = new AnalysisHistoryTableModel
            {
                Analysis = analysisName,
                Finished = DateTime.UtcNow,
                ItemCount = totals.ItemCount,
                TotalFileSize = totals.TotalFileSize
            };

            using (IScope scope = _scopeProvider.CreateScope())
            {
                scope.Database.Insert(record);

                scope.Complete();
            }
        }

        public void AddRemovedItems(string analysisName, int removedCount)
        {
            if (removedCount == 0)
            {
                return;
            }

            try
            {
                using (IScope scope = _scopeProvider.CreateScope())
                {
                    string table = scope.SqlContext.SqlSyntax.GetQuotedTableName(AnalysisHistoryTableModel.TableName);
                    scope.Database.Execute(
                        $"UPDATE {table} SET removedCount = removedCount + @0 WHERE id = (SELECT MAX(h.id) FROM {table} h WHERE h.analysis = @1)",
                        removedCount,
                        analysisName);

                    scope.Complete();
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Could not add {removedCount} removed items to the history of the {analysis} analysis", removedCount, analysisName);
            }
        }

        public AnalysisHistoryStateResponseModel? GetState(string analysisName)
        {
            List<AnalysisHistoryTableModel> records;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Sql<ISqlContext> sql = BuildNewestFirstSql(scope, analysisName);
                records = scope.Database.SkipTake<AnalysisHistoryTableModel>(0, 2, sql);
            }

            if (records.Count == 0)
            {
                return null;
            }

            var state = new AnalysisHistoryStateResponseModel();
            if (records.Count == 2)
            {
                AnalysisHistoryTableModel lastRecord = records[0];
                AnalysisHistoryTableModel previousRecord = records[1];

                state.Previous = new AnalysisPreviousResponseModel
                {
                    Finished = AsUtc(previousRecord.Finished),
                    ItemCount = previousRecord.ItemCount,
                    RemovedCount = previousRecord.RemovedCount + lastRecord.RemovedCount
                };
            }

            return state;
        }

        public AnalysisHistoryResponseModel GetHistory(string analysisName)
        {
            List<AnalysisHistoryTableModel> records;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                Sql<ISqlContext> sql = BuildNewestFirstSql(scope, analysisName);
                records = scope.Database.Fetch<AnalysisHistoryTableModel>(sql);
            }

            var history = new AnalysisHistoryResponseModel();
            for (int i = 0; i < records.Count; i++)
            {
                AnalysisHistoryTableModel record = records[i];
                var item = new AnalysisHistoryItemResponseModel
                {
                    Finished = AsUtc(record.Finished),
                    ItemCount = record.ItemCount,
                    TotalFileSize = record.TotalFileSize
                };

                bool hasPreviousRecord = i + 1 < records.Count;
                if (hasPreviousRecord)
                {
                    AnalysisHistoryTableModel previousRecord = records[i + 1];
                    item.Change = record.ItemCount - previousRecord.ItemCount;
                    item.RemovedCount = previousRecord.RemovedCount;
                }

                history.Items.Add(item);
            }

            return history;
        }

        private static Sql<ISqlContext> BuildNewestFirstSql(IScope scope, string analysisName)
        {
            string table = scope.SqlContext.SqlSyntax.GetQuotedTableName(AnalysisHistoryTableModel.TableName);

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("h.*")
                .From($"{table} h")
                .Where("h.analysis = @0", analysisName)
                .OrderBy("h.id DESC");

            return sql;
        }

        private static DateTimeOffset AsUtc(DateTime value)
        {
            DateTime utcValue = DateTime.SpecifyKind(value, DateTimeKind.Utc);
            var offset = new DateTimeOffset(utcValue);

            return offset;
        }
    }
}
