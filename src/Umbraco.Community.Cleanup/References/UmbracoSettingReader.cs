using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;

namespace Umbraco.Community.Cleanup.References
{
    public enum UmbracoSettingKind
    {
        User,
        UserGroup,
        DataType,
        ContentType
    }

    // The items that the settings of Umbraco in the database name: start nodes, settings of data types, descriptions of types and properties
    public static class UmbracoSettingReader
    {
        private static readonly List<(UmbracoSettingKind Kind, string Query)> _startNodeQueries = new List<(UmbracoSettingKind Kind, string Query)>
        {
            (UmbracoSettingKind.User, "SELECT u.userName AS Name, s.startNode AS StartNodeId FROM umbracoUserStartNode s INNER JOIN umbracoUser u ON u.id = s.userId"),
            (UmbracoSettingKind.UserGroup, "SELECT userGroupName AS Name, startContentId AS StartNodeId FROM umbracoUserGroup WHERE startContentId IS NOT NULL"),
            (UmbracoSettingKind.UserGroup, "SELECT userGroupName AS Name, startMediaId AS StartNodeId FROM umbracoUserGroup WHERE startMediaId IS NOT NULL")
        };

        private static readonly List<(UmbracoSettingKind Kind, string Query)> _textQueries = new List<(UmbracoSettingKind Kind, string Query)>
        {
            (UmbracoSettingKind.DataType, "SELECT n.text AS Name, d.config AS SettingText FROM umbracoDataType d INNER JOIN umbracoNode n ON n.id = d.nodeId WHERE d.config IS NOT NULL"),
            (UmbracoSettingKind.ContentType, "SELECT n.text AS Name, t.description AS SettingText FROM cmsContentType t INNER JOIN umbracoNode n ON n.id = t.nodeId WHERE t.description IS NOT NULL"),
            (UmbracoSettingKind.ContentType, "SELECT n.text AS Name, p.Description AS SettingText FROM cmsPropertyType p INNER JOIN umbracoNode n ON n.id = p.contentTypeId WHERE p.Description IS NOT NULL")
        };

        public static HashSet<(int Id, string Name, UmbracoSettingKind Kind)> FindUses(IScope scope, IReferenceFinder finder, CancellationToken cancellationToken)
        {
            var uses = new HashSet<(int Id, string Name, UmbracoSettingKind Kind)>();
            foreach ((UmbracoSettingKind kind, string query) in _startNodeQueries)
            {
                foreach (SettingRowModel row in scope.Database.Query<SettingRowModel>(scope.SqlContext.Sql(query)))
                {
                    cancellationToken.ThrowIfCancellationRequested();

                    if (finder.IsKnownId(row.StartNodeId))
                    {
                        uses.Add((row.StartNodeId, row.Name, kind));
                    }
                }
            }

            var ids = new HashSet<int>();
            foreach ((UmbracoSettingKind kind, string query) in _textQueries)
            {
                foreach (SettingRowModel row in scope.Database.Query<SettingRowModel>(scope.SqlContext.Sql(query)))
                {
                    cancellationToken.ThrowIfCancellationRequested();

                    ids.Clear();
                    finder.FindIds(row.SettingText, ids);

                    foreach (int id in ids)
                    {
                        uses.Add((id, row.Name, kind));
                    }
                }
            }

            return uses;
        }

        private class SettingRowModel
        {
            public string Name { get; set; } = string.Empty;

            public int StartNodeId { get; set; }

            public string? SettingText { get; set; }
        }
    }
}
