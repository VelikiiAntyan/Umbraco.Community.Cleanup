using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;

namespace Umbraco.Community.Cleanup.References
{
    public static class ActiveReferenceReader
    {
        public static HashSet<Guid> GetIdsReferencedByActiveItems(IScope scope, List<Guid> ids, string ignoredRelationTypeAlias)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("DISTINCT n.uniqueId")
                .From("umbracoRelation r")
                .InnerJoin("umbracoRelationType rt").On("rt.id = r.relType")
                .InnerJoin("umbracoNode n").On("n.id = r.childId")
                .InnerJoin("umbracoNode p").On("p.id = r.parentId")
                .Where("rt.alias <> @0", ignoredRelationTypeAlias)
                .Where("p.trashed = 0")
                .Where("n.uniqueId IN (@0)", ids);

            var referencedIds = new HashSet<Guid>(scope.Database.Fetch<Guid>(sql));

            return referencedIds;
        }
    }
}
