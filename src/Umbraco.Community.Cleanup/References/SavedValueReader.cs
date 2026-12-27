using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;

namespace Umbraco.Community.Cleanup.References
{
    public static class SavedValueReader
    {
        public static HashSet<(int Id, int OwnerId)> FindUses(IScope scope, IReferenceFinder finder, DateTime? changedSinceUtc, CancellationToken cancellationToken)
        {
            string current = scope.SqlContext.SqlSyntax.GetQuotedColumnName("current");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("cv.nodeId AS NodeId, pd.textValue AS TextValue, pd.varcharValue AS VarcharValue")
                .From("umbracoPropertyData pd")
                .InnerJoin("umbracoContentVersion cv").On("cv.id = pd.versionId")
                .LeftJoin("umbracoDocumentVersion dv").On("dv.id = cv.id")
                .LeftJoin("umbracoDocument d").On("d.nodeId = cv.nodeId")
                .Where($"(cv.{current} = 1 OR (dv.published = 1 AND d.published = 1))")
                .Where("(pd.textValue IS NOT NULL OR pd.varcharValue IS NOT NULL)");

            if (changedSinceUtc != null)
            {
                sql = sql.Where("cv.versionDate >= @0", changedSinceUtc.Value);
            }

            var uses = new HashSet<(int Id, int OwnerId)>();
            var ids = new HashSet<int>();
            foreach (SavedValueRowModel row in scope.Database.Query<SavedValueRowModel>(sql))
            {
                cancellationToken.ThrowIfCancellationRequested();

                ids.Clear();
                finder.FindIds(row.TextValue, ids);
                finder.FindIds(row.VarcharValue, ids);

                foreach (int id in ids)
                {
                    if (id != row.NodeId)
                    {
                        uses.Add((id, row.NodeId));
                    }
                }
            }

            return uses;
        }

        private class SavedValueRowModel
        {
            public int NodeId { get; set; }

            public string? TextValue { get; set; }

            public string? VarcharValue { get; set; }
        }
    }
}
