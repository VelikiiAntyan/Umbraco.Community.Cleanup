using Microsoft.Extensions.Options;
using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.References;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.UnpublishedPages
{
    public interface IPageLinkReader
    {
        List<PageLookupRowModel> ReadPages(IScope scope, bool onlyUnpublishedPages);

        HashSet<(int PageId, int OwnerId)> FindLinks(IScope scope, PageReferenceFinder finder, DateTime? changedSinceUtc, CancellationToken cancellationToken);

        HashSet<(int PageId, int OwnerId)> ReadRelations(IScope scope);

        HashSet<(int PageId, string Source)> FindExtraSourceUses(IScope scope, PageReferenceFinder finder, CancellationToken cancellationToken);
    }

    public class PageLinkReader : IPageLinkReader
    {
        private static readonly Guid _documentObjectType = UmbracoConstants.ObjectTypes.Document;

        private readonly UnpublishedPagesConfiguration _configuration;
        private readonly IExtraSourceReader _extraSourceReader;

        public PageLinkReader(IOptions<UnpublishedPagesConfiguration> configuration, IExtraSourceReader extraSourceReader)
        {
            _configuration = configuration.Value;
            _extraSourceReader = extraSourceReader;
        }

        public List<PageLookupRowModel> ReadPages(IScope scope, bool onlyUnpublishedPages)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("n.id AS Id, n.uniqueId AS UniqueId, n.path AS Path")
                .From("umbracoNode n")
                .InnerJoin("umbracoDocument d").On("d.nodeId = n.id")
                .Where("n.nodeObjectType = @0", _documentObjectType);

            if (onlyUnpublishedPages)
            {
                sql = sql
                    .Where("n.trashed = 0")
                    .Where("d.published = 0");
            }

            List<PageLookupRowModel> pages = scope.Database.Fetch<PageLookupRowModel>(sql);

            return pages;
        }

        public HashSet<(int PageId, int OwnerId)> FindLinks(IScope scope, PageReferenceFinder finder, DateTime? changedSinceUtc, CancellationToken cancellationToken)
        {
            HashSet<(int PageId, int OwnerId)> links = SavedValueReader.FindUses(scope, finder, changedSinceUtc, cancellationToken);

            return links;
        }

        public HashSet<(int PageId, int OwnerId)> ReadRelations(IScope scope)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("r.childId AS PageId, r.parentId AS OwnerId")
                .From("umbracoRelation r")
                .InnerJoin("umbracoRelationType rt").On("rt.id = r.relType")
                .InnerJoin("umbracoDocument d").On("d.nodeId = r.childId")
                .Where("rt.isDependency = 1");

            var relations = new HashSet<(int PageId, int OwnerId)>();
            foreach (PageLinkRowModel row in scope.Database.Query<PageLinkRowModel>(sql))
            {
                relations.Add((row.PageId, row.OwnerId));
            }

            return relations;
        }

        public HashSet<(int PageId, string Source)> FindExtraSourceUses(IScope scope, PageReferenceFinder finder, CancellationToken cancellationToken)
        {
            HashSet<(int PageId, string Source)> uses = _extraSourceReader.FindUses(scope, _configuration.ExtraSources, finder, cancellationToken);

            return uses;
        }
    }
}
