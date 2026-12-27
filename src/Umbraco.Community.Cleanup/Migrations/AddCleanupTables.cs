using Microsoft.Extensions.Logging;
using Umbraco.Cms.Infrastructure.Migrations;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;
using Umbraco.Community.Cleanup.UnusedMedia.Models;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.Migrations
{
    public class AddCleanupTables : AsyncMigrationBase
    {
        public AddCleanupTables(IMigrationContext context) : base(context)
        {
        }

        protected override Task MigrateAsync()
        {
            AddTable<MediaUsageTableModel>(MediaUsageTableModel.TableName);
            AddTable<MediaCandidateTableModel>(MediaCandidateTableModel.TableName);
            AddTable<PageLinkTableModel>(PageLinkTableModel.TableName);
            AddTable<PropertyValueCountTableModel>(PropertyValueCountTableModel.TableName);
            AddTable<AnalysisHistoryTableModel>(AnalysisHistoryTableModel.TableName);

            return Task.CompletedTask;
        }

        private void AddTable<TTable>(string tableName)
        {
            if (TableExists(tableName))
            {
                Logger.LogInformation("The table {table} already exists, skipping", tableName);
                return;
            }

            Create.Table<TTable>().Do();
        }
    }
}
