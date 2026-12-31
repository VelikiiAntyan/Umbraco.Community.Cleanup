using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;

namespace Umbraco.Community.Cleanup
{
    public static class SqlExtensions
    {
        // Without paths the user sees every node
        public static Sql<ISqlContext> WhereInStartNodes(this Sql<ISqlContext> sql, List<string>? startNodePaths)
        {
            if (startNodePaths == null)
            {
                return sql;
            }

            var conditions = new List<string>();
            var parameters = new List<object>();
            foreach (string startNodePath in startNodePaths)
            {
                conditions.Add($"n.path = @{parameters.Count} OR n.path LIKE @{parameters.Count + 1}");
                parameters.Add(startNodePath);
                parameters.Add(startNodePath + ",%");
            }

            string startNodeCondition = "(" + string.Join(" OR ", conditions) + ")";
            Sql<ISqlContext> filteredSql = sql.Where(startNodeCondition, parameters.ToArray());

            return filteredSql;
        }
    }
}
