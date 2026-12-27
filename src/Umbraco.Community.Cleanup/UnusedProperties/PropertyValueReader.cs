using System.Text.Json;
using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Persistence.SqlSyntax;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.UnusedProperties.Models;
using UmbracoAliases = Umbraco.Cms.Core.Constants.PropertyEditors.Aliases;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public interface IPropertyValueReader
    {
        Dictionary<int, DirectValueCountRowModel> CountDirectValues(IScope scope, PropertySchema schema, List<int>? propertyTypeIds);

        BlockValueCounter CountBlockValues(IScope scope, PropertySchema schema, DateTime? changedSinceUtc, CancellationToken cancellationToken);
    }

    public class PropertyValueReader : IPropertyValueReader
    {
        private const string _legacyRichTextEditorAlias = "Umbraco.TinyMCE";
        private const string _blocksConfigurationKey = "blocks";
        private const int _maxParametersPerQuery = 2000;
        private const int _maxPropertyTypeIdsPerDirectQuery = 1000;

        private static readonly HashSet<string> _blockEditorAliases = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            UmbracoAliases.BlockList,
            UmbracoAliases.BlockGrid,
            UmbracoAliases.SingleBlock
        };

        private static readonly HashSet<string> _richTextEditorAliases = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            UmbracoAliases.RichText,
            _legacyRichTextEditorAlias
        };

        public Dictionary<int, DirectValueCountRowModel> CountDirectValues(IScope scope, PropertySchema schema, List<int>? propertyTypeIds)
        {
            var counts = new Dictionary<int, DirectValueCountRowModel>();
            if (propertyTypeIds != null && propertyTypeIds.Count == 0)
            {
                return counts;
            }

            List<int> trueFalseIds = schema.PropertyTypes
                .Where(x => IsEditor(schema, x, UmbracoAliases.Boolean))
                .Select(x => x.Id)
                .ToList();

            if (propertyTypeIds == null)
            {
                AddDirectCounts(scope, trueFalseIds, null, counts);

                return counts;
            }

            int[][] chunks = propertyTypeIds
                .Chunk(_maxPropertyTypeIdsPerDirectQuery)
                .ToArray();

            foreach (int[] chunk in chunks)
            {
                AddDirectCounts(scope, trueFalseIds, chunk, counts);
            }

            return counts;
        }

        private static void AddDirectCounts(IScope scope, List<int> trueFalseIds, int[]? propertyTypeIds, Dictionary<int, DirectValueCountRowModel> counts)
        {
            Sql<ISqlContext> sql = BuildVersionSql(scope, "pd.propertyTypeId AS PropertyTypeId, COUNT(DISTINCT cv.nodeId) AS Items, MAX(cv.versionDate) AS LastValueDate");
            sql = AddHasValueCondition(scope, sql, trueFalseIds);

            if (propertyTypeIds != null)
            {
                sql = sql.Where("pd.propertyTypeId IN (@0)", propertyTypeIds);
            }

            sql = sql.GroupBy("pd.propertyTypeId");

            List<DirectValueCountRowModel> rows = scope.Database.Fetch<DirectValueCountRowModel>(sql);
            foreach (DirectValueCountRowModel row in rows)
            {
                counts[row.PropertyTypeId] = row;
            }
        }

        public BlockValueCounter CountBlockValues(IScope scope, PropertySchema schema, DateTime? changedSinceUtc, CancellationToken cancellationToken)
        {
            var counter = new BlockValueCounter(schema);

            List<int> blockPropertyTypeIds = schema.PropertyTypes
                .Where(x => IsBlockProperty(schema, x))
                .Select(x => x.Id)
                .ToList();

            int[][] chunks = blockPropertyTypeIds
                .Chunk(_maxParametersPerQuery)
                .ToArray();

            foreach (int[] chunk in chunks)
            {
                Sql<ISqlContext> sql = BuildVersionSql(scope, "cv.nodeId AS NodeId, cv.versionDate AS VersionDate, pd.textValue AS TextValue")
                    .Where("pd.propertyTypeId IN (@0)", chunk)
                    .Where("pd.textValue LIKE @0", "{%");

                if (changedSinceUtc != null)
                {
                    sql = sql.Where("cv.versionDate >= @0", changedSinceUtc.Value);
                }

                foreach (BlockValueRowModel row in scope.Database.Query<BlockValueRowModel>(sql))
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    counter.Add(row.NodeId, row.VersionDate, row.TextValue);
                }
            }

            return counter;
        }

        private static Sql<ISqlContext> BuildVersionSql(IScope scope, string select)
        {
            string current = scope.SqlContext.SqlSyntax.GetQuotedColumnName("current");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select(select)
                .From("umbracoPropertyData pd")
                .InnerJoin("umbracoContentVersion cv").On("cv.id = pd.versionId")
                .InnerJoin("umbracoNode n").On("n.id = cv.nodeId")
                .LeftJoin("umbracoDocumentVersion dv").On("dv.id = cv.id")
                .LeftJoin("umbracoDocument d").On("d.nodeId = cv.nodeId")
                .Where("n.trashed = 0")
                .Where($"(cv.{current} = 1 OR (dv.published = 1 AND d.published = 1))");

            return sql;
        }

        internal static Sql<ISqlContext> AddHasValueCondition(IScope scope, Sql<ISqlContext> sql, List<int> trueFalseIds)
        {
            ISqlSyntaxProvider sqlSyntax = scope.SqlContext.SqlSyntax;
            bool isSqlServer = sqlSyntax.ProviderName == Constants.SqlServerProviderName;

            string shortTextCondition = isSqlServer
                ? "DATALENGTH(pd.textValue) > 8"
                : $"{sqlSyntax.Length}(pd.textValue) > 4";

            string shortText = isSqlServer
                ? "CAST(pd.textValue AS nvarchar(4))"
                : "pd.textValue";

            string emptyTexts = "('', '[]', '{}')";

            string emptyInt = "pd.intValue IS NULL";
            if (trueFalseIds.Count > 0)
            {
                emptyInt = "(pd.intValue IS NULL OR (pd.intValue = 0 AND pd.propertyTypeId IN (@0)))";
            }

            string emptyVarchar = $"(pd.varcharValue IS NULL OR LTRIM(RTRIM(pd.varcharValue)) IN {emptyTexts})";
            string emptyText = $"(CASE WHEN pd.textValue IS NULL THEN 1 WHEN {shortTextCondition} THEN 0 WHEN LTRIM(RTRIM({shortText})) IN {emptyTexts} THEN 1 ELSE 0 END) = 1";
            string condition = $"NOT ({emptyInt} AND pd.decimalValue IS NULL AND pd.dateValue IS NULL AND {emptyVarchar} AND {emptyText})";

            Sql<ISqlContext> filteredSql = trueFalseIds.Count > 0
                ? sql.Where(condition, trueFalseIds)
                : sql.Where(condition);

            return filteredSql;
        }

        private static bool IsEditor(PropertySchema schema, PropertyTypeRowModel propertyType, string editorAlias)
        {
            DataTypeRowModel? dataType = schema.DataTypes.GetValueOrDefault(propertyType.DataTypeId);
            bool isEditor = dataType != null && string.Equals(dataType.EditorAlias, editorAlias, StringComparison.OrdinalIgnoreCase);

            return isEditor;
        }

        private static bool IsBlockProperty(PropertySchema schema, PropertyTypeRowModel propertyType)
        {
            DataTypeRowModel? dataType = schema.DataTypes.GetValueOrDefault(propertyType.DataTypeId);
            if (dataType == null)
            {
                return false;
            }

            if (_blockEditorAliases.Contains(dataType.EditorAlias))
            {
                return true;
            }

            if (_richTextEditorAliases.Contains(dataType.EditorAlias) == false || string.IsNullOrWhiteSpace(dataType.Config))
            {
                return false;
            }

            try
            {
                using JsonDocument document = JsonDocument.Parse(dataType.Config);
                bool hasBlocks = document.RootElement.ValueKind == JsonValueKind.Object
                    && document.RootElement.TryGetProperty(_blocksConfigurationKey, out JsonElement blocks)
                    && blocks.ValueKind == JsonValueKind.Array
                    && blocks.GetArrayLength() > 0;

                return hasBlocks;
            }
            catch (JsonException)
            {
                return false;
            }
        }
    }
}
