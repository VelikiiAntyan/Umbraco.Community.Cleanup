using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Events;
using Umbraco.Cms.Core.Migrations;
using Umbraco.Cms.Core.Notifications;
using Umbraco.Cms.Core.Scoping;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Infrastructure.Migrations;
using Umbraco.Cms.Infrastructure.Migrations.Upgrade;

namespace Umbraco.Community.Cleanup.Migrations
{
    public class CleanupMigration : INotificationAsyncHandler<UmbracoApplicationStartingNotification>
    {
        private const string _planName = "Umbraco.Community.Cleanup";

        private readonly ICoreScopeProvider _coreScopeProvider;
        private readonly IMigrationPlanExecutor _migrationPlanExecutor;
        private readonly IKeyValueService _keyValueService;
        private readonly IRuntimeState _runtimeState;
        private readonly ILogger<CleanupMigration> _logger;

        public CleanupMigration(
            ICoreScopeProvider coreScopeProvider,
            IMigrationPlanExecutor migrationPlanExecutor,
            IKeyValueService keyValueService,
            IRuntimeState runtimeState,
            ILogger<CleanupMigration> logger)
        {
            _coreScopeProvider = coreScopeProvider;
            _migrationPlanExecutor = migrationPlanExecutor;
            _keyValueService = keyValueService;
            _runtimeState = runtimeState;
            _logger = logger;
        }

        public async Task HandleAsync(UmbracoApplicationStartingNotification notification, CancellationToken cancellationToken)
        {
            if (_runtimeState.Level < RuntimeLevel.Run)
            {
                return;
            }

            try
            {
                var migrationPlan = new MigrationPlan(_planName);

                migrationPlan.From(string.Empty)
                    .To<AddCleanupUserGroup>("add-cleanup-user-group")
                    .To<AddCleanupTables>("add-cleanup-tables");

                var upgrader = new Upgrader(migrationPlan);
                await upgrader.ExecuteAsync(_migrationPlanExecutor, _coreScopeProvider, _keyValueService);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Cleanup migration failed");
            }
        }
    }
}
