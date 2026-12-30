using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Persistence.SqlSyntax;
using Umbraco.Cms.Infrastructure.Scoping;

namespace Umbraco.Community.Cleanup.References
{
    public static class DictionaryTextReader
    {
        // The items that a text of a dictionary item names, with the key of that dictionary item
        public static HashSet<(int Id, string DictionaryKey)> FindUses(IScope scope, IReferenceFinder finder, CancellationToken cancellationToken)
        {
            ISqlSyntaxProvider sqlSyntax = scope.SqlContext.SqlSyntax;
            string key = sqlSyntax.GetQuotedColumnName("key");
            string value = sqlSyntax.GetQuotedColumnName("value");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select($"d.{key} AS DictionaryKey, t.{value} AS TextValue")
                .From("cmsLanguageText t")
                .InnerJoin("cmsDictionary d").On("d.id = t.UniqueId");

            var uses = new HashSet<(int Id, string DictionaryKey)>();
            var ids = new HashSet<int>();
            foreach (DictionaryTextRowModel row in scope.Database.Query<DictionaryTextRowModel>(sql))
            {
                cancellationToken.ThrowIfCancellationRequested();

                ids.Clear();
                finder.FindIds(row.TextValue, ids);

                foreach (int id in ids)
                {
                    uses.Add((id, row.DictionaryKey));
                }
            }

            return uses;
        }

        private class DictionaryTextRowModel
        {
            public string DictionaryKey { get; set; } = string.Empty;

            public string? TextValue { get; set; }
        }
    }
}
