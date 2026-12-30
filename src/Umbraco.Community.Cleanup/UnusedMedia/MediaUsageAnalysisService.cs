using System.Diagnostics;
using System.Globalization;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using NPoco;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Persistence.SqlSyntax;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnusedMedia.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.UnusedMedia
{
    public interface IMediaUsageAnalysisService
    {
        MediaUsageAnalysisResponseModel GetStatus();

        MediaUsageAnalysisModel? GetLastAnalysis();

        void Start(string? timeZoneId);
    }

    public class MediaUsageAnalysisService : IMediaUsageAnalysisService, ICleanupAnalysis
    {
        public const string AnalysisName = "MediaUsage";

        private const string _runIdKey = "Umbraco.Community.Cleanup.MediaUsage.RunId";
        private const int _defaultMediaAgeInDays = 30;
        private const int _commandTimeoutSeconds = 3600;
        private const int _rowsPerBatch = 10000;
        private const int _idsPerBatch = 10000;
        private const string _unknownFileType = "Unknown";

        private readonly IScopeProvider _scopeProvider;
        private readonly IAnalysisRunner _analysisRunner;
        private readonly IMediaUsageReader _mediaUsageReader;
        private readonly IKeyValueService _keyValueService;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly IServiceScopeFactory _serviceScopeFactory;
        private readonly ILogger<MediaUsageAnalysisService> _logger;

        public MediaUsageAnalysisService(
            IScopeProvider scopeProvider,
            IAnalysisRunner analysisRunner,
            IMediaUsageReader mediaUsageReader,
            IKeyValueService keyValueService,
            IAnalysisHistoryService analysisHistoryService,
            IServiceScopeFactory serviceScopeFactory,
            ILogger<MediaUsageAnalysisService> logger)
        {
            _scopeProvider = scopeProvider;
            _analysisRunner = analysisRunner;
            _mediaUsageReader = mediaUsageReader;
            _keyValueService = keyValueService;
            _analysisHistoryService = analysisHistoryService;
            _serviceScopeFactory = serviceScopeFactory;
            _logger = logger;
        }

        public string Name => AnalysisName;

        public MediaUsageAnalysisResponseModel GetStatus()
        {
            AnalysisStatusModel runStatus = _analysisRunner.GetStatus(Name);

            var status = new MediaUsageAnalysisResponseModel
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

        public MediaUsageAnalysisModel? GetLastAnalysis()
        {
            LastAnalysisModel? lastAnalysis = _analysisRunner.GetLastAnalysis(Name);
            if (lastAnalysis == null)
            {
                return null;
            }

            int? runId = ReadRunId();
            if (runId == null)
            {
                return null;
            }

            var model = new MediaUsageAnalysisModel
            {
                RunId = runId.Value,
                StartedUtc = lastAnalysis.StartedUtc
            };

            return model;
        }

        public void Start(string? timeZoneId)
        {
            _analysisRunner.Start(this, timeZoneId);
        }

        public void Analyze(AnalysisRunContext context)
        {
            CancellationToken cancellationToken = context.CancellationToken;
            var stopwatch = Stopwatch.StartNew();
            _logger.LogInformation("Media usage analysis started");

            int maxMediaId;
            HashSet<(int MediaId, int OwnerId)> valueUses;
            HashSet<(int MediaId, int OwnerId)> relationUses;
            HashSet<(int MediaId, string Source)> extraSourceUses;
            MediaReferenceFinder finder;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                scope.Database.CommandTimeout = _commandTimeoutSeconds;

                finder = _mediaUsageReader.CreateFinder(scope, null);
                maxMediaId = finder.MaxMediaId;

                valueUses = _mediaUsageReader.FindValueUses(scope, finder, null, cancellationToken);
                relationUses = _mediaUsageReader.FindRelationUses(scope, finder, cancellationToken);
                extraSourceUses = _mediaUsageReader.FindExtraSourceUses(scope, finder, cancellationToken);
            }

            HashSet<(int MediaId, string Source, MediaUseKind Kind)> codeUses = _mediaUsageReader.FindCodeUses(finder, cancellationToken);

            int currentRunId = ReadRunId() ?? 0;
            int newRunId = currentRunId + 1;

            var ownerUses = new HashSet<(int MediaId, int OwnerId)>(valueUses);
            foreach ((int mediaId, int ownerId) in relationUses)
            {
                ownerUses.Add((mediaId, ownerId));
            }

            var rows = new List<MediaUsageTableModel>();
            foreach ((int mediaId, int ownerId) in ownerUses)
            {
                rows.Add(new MediaUsageTableModel { RunId = newRunId, MediaId = mediaId, OwnerId = ownerId });
            }

            foreach ((int mediaId, string source) in extraSourceUses)
            {
                rows.Add(new MediaUsageTableModel { RunId = newRunId, MediaId = mediaId, Source = source });
            }

            foreach ((int mediaId, string source, MediaUseKind _) in codeUses)
            {
                string shortSource = source.Substring(Math.Max(0, source.Length - MediaUsageTableModel.MaxSourceLength));
                rows.Add(new MediaUsageTableModel { RunId = newRunId, MediaId = mediaId, Source = shortSource });
            }

            cancellationToken.ThrowIfCancellationRequested();

            DeleteOtherRuns(context, currentRunId, cancellationToken);
            InsertUsageRows(context, rows, cancellationToken);
            int candidateCount = InsertCandidates(context, newRunId, maxMediaId, cancellationToken);

            // Before the transaction: on SQLite a transaction that reads first can't write after a write from elsewhere
            AnalysisTotalsModel totals = GetDefaultTotals(context, newRunId);

            using (IScope scope = _scopeProvider.CreateScope())
            {
                scope.Database.CommandTimeout = _commandTimeoutSeconds;

                _analysisHistoryService.AddRecord(AnalysisName, totals);

                _keyValueService.SetValue(_runIdKey, newRunId.ToString(CultureInfo.InvariantCulture));
                context.SaveFinished();

                scope.Complete();
            }

            try
            {
                DeleteOtherRuns(context, newRunId, CancellationToken.None);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "The rows of earlier media usage analyses could not be deleted, the next analysis deletes them");
            }

            _logger.LogInformation(
                "Media usage analysis finished in {seconds} s: {valueUses} uses in values, {relationUses} uses in relations, {extraSourceUses} uses in extra sources, {codeUses} uses in code, files and settings, {candidates} media items with no references",
                Math.Round(stopwatch.Elapsed.TotalSeconds, 1),
                valueUses.Count,
                relationUses.Count,
                extraSourceUses.Count,
                codeUses.Count,
                candidateCount);
        }

        private AnalysisTotalsModel GetDefaultTotals(AnalysisRunContext context, int runId)
        {
            DateTime lastDay = context.GetToday().AddDays(-_defaultMediaAgeInDays);
            var filter = new UnusedMediaFilterModel
            {
                AddedTo = context.GetStartOfDay(lastDay.AddDays(1)),
                HideUsedOnlyByTrashedItems = true
            };

            using (IServiceScope serviceScope = _serviceScopeFactory.CreateScope())
            {
                IUnusedMediaService unusedMediaService = serviceScope.ServiceProvider.GetRequiredService<IUnusedMediaService>();
                AnalysisTotalsModel totals = unusedMediaService.GetTotalsForAllUsers(filter, runId);

                return totals;
            }
        }

        private int? ReadRunId()
        {
            string? value = _keyValueService.GetValue(_runIdKey);
            bool isRunId = int.TryParse(value, NumberStyles.Integer, CultureInfo.InvariantCulture, out int runId);
            if (isRunId == false)
            {
                return null;
            }

            return runId;
        }

        private IScope CreateWriteScope()
        {
            IScope scope = _scopeProvider.CreateScope();
            scope.Database.CommandTimeout = _commandTimeoutSeconds;

            return scope;
        }

        private void InsertUsageRows(AnalysisRunContext context, List<MediaUsageTableModel> rows, CancellationToken cancellationToken)
        {
            MediaUsageTableModel[][] batches = rows
                .Chunk(_rowsPerBatch)
                .ToArray();

            foreach (MediaUsageTableModel[] batch in batches)
            {
                cancellationToken.ThrowIfCancellationRequested();

                using (IScope scope = CreateWriteScope())
                {
                    context.ThrowIfTakenOver();

                    scope.Database.BulkInsertRecords(batch);

                    scope.Complete();
                }
            }
        }

        private int InsertCandidates(AnalysisRunContext context, int runId, int maxMediaId, CancellationToken cancellationToken)
        {
            int candidateCount = 0;
            for (int fromId = 0; fromId < maxMediaId; fromId += _idsPerBatch)
            {
                cancellationToken.ThrowIfCancellationRequested();

                int toId = Math.Min(fromId + _idsPerBatch, maxMediaId);
                using (IScope scope = CreateWriteScope())
                {
                    context.ThrowIfTakenOver();

                    ISqlSyntaxProvider sqlSyntax = scope.SqlContext.SqlSyntax;
                    string usageTable = sqlSyntax.GetQuotedTableName(MediaUsageTableModel.TableName);
                    string candidateTable = sqlSyntax.GetQuotedTableName(MediaCandidateTableModel.TableName);
                    string current = sqlSyntax.GetQuotedColumnName("current");
                    bool isSqlServer = sqlSyntax.ProviderName == Constants.SqlServerProviderName;
                    string castFunction = isSqlServer ? "TRY_CAST" : "CAST";
                    string usedOnlyByTrashedItems = $"CASE WHEN EXISTS (SELECT 1 FROM {usageTable} mu INNER JOIN umbracoNode o ON o.id = mu.ownerId WHERE mu.runId = @0 AND mu.mediaId = n.id) THEN 1 ELSE 0 END";
                    string fileSize = $"MAX(CASE WHEN pt.Alias = @0 THEN {castFunction}(NULLIF(pd.varcharValue, '') AS BIGINT) END)";
                    string fileTypeName = $"CASE WHEN LOWER(pd.varcharValue) IN ('jpg', 'jpeg', 'jpe', 'jfif') THEN 'JPEG' WHEN LOWER(pd.varcharValue) = 'tif' THEN 'TIFF' WHEN LOWER(pd.varcharValue) = 'htm' THEN 'HTML' ELSE UPPER(SUBSTRING(NULLIF(pd.varcharValue, ''), 1, {MediaCandidateTableModel.MaxFileTypeLength})) END";
                    string fileType = $"MAX(CASE WHEN pt.Alias = @1 THEN {fileTypeName} END)";
                    string files = $"SELECT cv.nodeId, {fileSize} AS fileSize, {fileType} AS fileType FROM umbracoContentVersion cv INNER JOIN umbracoPropertyData pd ON pd.versionId = cv.id INNER JOIN cmsPropertyType pt ON pt.id = pd.propertyTypeId WHERE cv.{current} = 1 AND cv.nodeId > @2 AND cv.nodeId <= @3 AND pt.Alias IN (@0, @1) GROUP BY cv.nodeId";

                    Sql<ISqlContext> candidateSql = scope.SqlContext.Sql()
                        .Append($"INSERT INTO {candidateTable} (runId, mediaId, usedOnlyByTrashedItems, fileSize, fileType)")
                        .Append($"SELECT @0, n.id, {usedOnlyByTrashedItems}, f.fileSize, COALESCE(f.fileType, '{_unknownFileType}')", runId)
                        .From("umbracoNode n")
                        .InnerJoin("umbracoContent c").On("c.nodeId = n.id")
                        .InnerJoin("cmsContentType ct").On("ct.nodeId = c.contentTypeId")
                        .Append($"LEFT JOIN ({files}) f ON f.nodeId = n.id", UmbracoConstants.Conventions.Media.Bytes, UmbracoConstants.Conventions.Media.Extension, fromId, toId)
                        .Where("n.nodeObjectType = @0", UmbracoConstants.ObjectTypes.Media)
                        .Where("n.id > @0", fromId)
                        .Where("n.id <= @0", toId)
                        .Where("ct.alias <> @0", UmbracoConstants.Conventions.MediaTypes.Folder)
                        .Where("NOT EXISTS (SELECT 1 FROM umbracoNode ch WHERE ch.parentId = n.id)")
                        .Where($"NOT EXISTS (SELECT 1 FROM {usageTable} mu LEFT JOIN umbracoNode o ON o.id = mu.ownerId WHERE mu.runId = @0 AND mu.mediaId = n.id AND (mu.ownerId IS NULL OR o.trashed = 0))", runId);

                    candidateCount += scope.Database.Execute(candidateSql);

                    scope.Complete();
                }
            }

            return candidateCount;
        }

        private void DeleteOtherRuns(AnalysisRunContext context, int keepRunId, CancellationToken cancellationToken)
        {
            DeleteOtherRuns(context, MediaUsageTableModel.TableName, "id", keepRunId, cancellationToken);
            DeleteOtherRuns(context, MediaCandidateTableModel.TableName, "mediaId", keepRunId, cancellationToken);
        }

        private void DeleteOtherRuns(AnalysisRunContext context, string tableName, string rangeColumn, int keepRunId, CancellationToken cancellationToken)
        {
            IdRangeRowModel? range;
            string table;
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                table = scope.SqlContext.SqlSyntax.GetQuotedTableName(tableName);

                Sql<ISqlContext> rangeSql = scope.SqlContext.Sql()
                    .Select($"MIN({rangeColumn}) AS FromId, MAX({rangeColumn}) AS ToId")
                    .From(table)
                    .Where("runId <> @0", keepRunId);

                range = scope.Database.FirstOrDefault<IdRangeRowModel>(rangeSql);
            }

            if (range?.FromId == null || range.ToId == null)
            {
                return;
            }

            for (int fromId = range.FromId.Value; fromId <= range.ToId.Value; fromId += _idsPerBatch)
            {
                cancellationToken.ThrowIfCancellationRequested();

                using (IScope scope = CreateWriteScope())
                {
                    context.ThrowIfTakenOver();

                    Sql<ISqlContext> deleteSql = scope.SqlContext.Sql()
                        .Append($"DELETE FROM {table}")
                        .Where("runId <> @0", keepRunId)
                        .Where($"{rangeColumn} >= @0", fromId)
                        .Where($"{rangeColumn} < @0", fromId + _idsPerBatch);

                    scope.Database.Execute(deleteSql);

                    scope.Complete();
                }
            }
        }
    }
}
