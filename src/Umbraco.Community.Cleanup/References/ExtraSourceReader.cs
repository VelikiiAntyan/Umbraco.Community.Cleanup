using System.Collections.Concurrent;
using System.Globalization;
using Microsoft.Extensions.Logging;
using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Persistence.SqlSyntax;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Settings.Models;
using ColumnInfo = Umbraco.Cms.Infrastructure.Persistence.SqlSyntax.ColumnInfo;

namespace Umbraco.Community.Cleanup.References
{
    public interface IReferenceFinder
    {
        bool IsKnownId(int id);

        void FindIds(string? value, HashSet<int> ids);
    }

    public interface IExtraSourceReader
    {
        HashSet<(int Id, string Source)> FindUses(IScope scope, List<ExtraSourceConfiguration> extraSources, IReferenceFinder finder, CancellationToken cancellationToken);

        List<CleanupSettingProblem?> FindProblems(IScope scope, List<ExtraSourceConfiguration> extraSources);
    }

    public class ExtraSourceReader : IExtraSourceReader
    {
        private readonly ILogger<ExtraSourceReader> _logger;
        private readonly ConcurrentDictionary<string, bool> _skippedSources = new();

        public ExtraSourceReader(ILogger<ExtraSourceReader> logger)
        {
            _logger = logger;
        }

        public HashSet<(int Id, string Source)> FindUses(IScope scope, List<ExtraSourceConfiguration> extraSources, IReferenceFinder finder, CancellationToken cancellationToken)
        {
            var uses = new HashSet<(int Id, string Source)>();
            if (extraSources.Count == 0)
            {
                return uses;
            }

            ISqlSyntaxProvider sqlSyntax = scope.SqlContext.SqlSyntax;
            List<ColumnInfo> columns = sqlSyntax
                .GetColumnsInSchema(scope.Database)
                .ToList();

            foreach (ExtraSourceConfiguration extraSource in extraSources)
            {
                cancellationToken.ThrowIfCancellationRequested();

                ExtraSourceFormat? format = ParseFormat(extraSource.Format);
                if (format == null)
                {
                    LogSkippedSource(extraSource, "its format is unknown");
                    continue;
                }

                ColumnInfo? column = FindColumn(columns, extraSource);
                if (column == null)
                {
                    LogSkippedSource(extraSource, "it was not found in the database");
                    continue;
                }

                string source = $"{column.TableName}.{column.ColumnName}";
                string quotedTable = sqlSyntax.GetQuotedTableName(column.TableName);
                string quotedColumn = sqlSyntax.GetQuotedColumnName(column.ColumnName);

                Sql<ISqlContext> sql = scope.SqlContext.Sql()
                    .Select($"{quotedColumn} AS Value")
                    .From(quotedTable)
                    .Where($"{quotedColumn} IS NOT NULL");

                var ids = new HashSet<int>();
                foreach (IDictionary<string, object> row in scope.Database.Query<dynamic>(sql))
                {
                    object? value = row["Value"];
                    string? text = Convert.ToString(value, CultureInfo.InvariantCulture);
                    if (format == ExtraSourceFormat.Id)
                    {
                        bool isId = int.TryParse(text, out int id);
                        if (isId && finder.IsKnownId(id))
                        {
                            ids.Add(id);
                        }
                    }
                    else
                    {
                        finder.FindIds(text, ids);
                    }
                }

                foreach (int id in ids)
                {
                    uses.Add((id, source));
                }
            }

            return uses;
        }

        public List<CleanupSettingProblem?> FindProblems(IScope scope, List<ExtraSourceConfiguration> extraSources)
        {
            var problems = new List<CleanupSettingProblem?>();
            if (extraSources.Count == 0)
            {
                return problems;
            }

            List<ColumnInfo> columns = scope.SqlContext.SqlSyntax
                .GetColumnsInSchema(scope.Database)
                .ToList();

            foreach (ExtraSourceConfiguration extraSource in extraSources)
            {
                CleanupSettingProblem? problem = null;
                if (ParseFormat(extraSource.Format) == null)
                {
                    problem = CleanupSettingProblem.UnknownFormat;
                }
                else if (FindColumn(columns, extraSource) == null)
                {
                    problem = CleanupSettingProblem.ColumnNotFound;
                }

                problems.Add(problem);
            }

            return problems;
        }

        private static ColumnInfo? FindColumn(List<ColumnInfo> columns, ExtraSourceConfiguration extraSource)
        {
            ColumnInfo? column = columns
                .FirstOrDefault(x => string.Equals(x.TableName, extraSource.Table, StringComparison.OrdinalIgnoreCase)
                    && string.Equals(x.ColumnName, extraSource.Column, StringComparison.OrdinalIgnoreCase));

            return column;
        }

        private void LogSkippedSource(ExtraSourceConfiguration extraSource, string reason)
        {
            string key = $"{extraSource.Table}|{extraSource.Column}|{extraSource.Format}";
            bool isNew = _skippedSources.TryAdd(key, true);
            if (isNew)
            {
                _logger.LogWarning("The extra source {table}.{column} with the format {format} is skipped: {reason}", extraSource.Table, extraSource.Column, extraSource.Format, reason);
            }
        }

        private static ExtraSourceFormat? ParseFormat(string? format)
        {
            bool isText = string.IsNullOrEmpty(format) || string.Equals(format, nameof(ExtraSourceFormat.Text), StringComparison.OrdinalIgnoreCase);
            if (isText)
            {
                return ExtraSourceFormat.Text;
            }

            bool isId = string.Equals(format, nameof(ExtraSourceFormat.Id), StringComparison.OrdinalIgnoreCase);
            if (isId)
            {
                return ExtraSourceFormat.Id;
            }

            return null;
        }
    }
}
