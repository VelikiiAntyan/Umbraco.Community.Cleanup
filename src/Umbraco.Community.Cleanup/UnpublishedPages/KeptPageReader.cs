using System.Collections.Concurrent;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.UnusedProperties;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;
using UmbracoAliases = Umbraco.Cms.Core.Constants.PropertyEditors.Aliases;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.UnpublishedPages
{
    public interface IKeptPageReader
    {
        List<PagePathRowModel> ReadKeptPages(IScope scope, Dictionary<int, string?> unpublishedPagePaths);
    }

    public class KeptPageReader : IKeptPageReader
    {
        private const int _maxIdsPerQuery = 1000;

        private static readonly Guid _documentTypeObjectType = UmbracoConstants.ObjectTypes.DocumentType;

        private readonly UnpublishedPagesConfiguration _configuration;
        private readonly ILogger<KeptPageReader> _logger;
        private readonly ConcurrentDictionary<string, bool> _unknownAliases = new(StringComparer.OrdinalIgnoreCase);

        public KeptPageReader(IOptions<UnpublishedPagesConfiguration> configuration, ILogger<KeptPageReader> logger)
        {
            _configuration = configuration.Value;
            _logger = logger;
        }

        public List<PagePathRowModel> ReadKeptPages(IScope scope, Dictionary<int, string?> unpublishedPagePaths)
        {
            var keptPages = new List<PagePathRowModel>();

            List<string> aliases = _configuration.KeepPagesWithValueIn
                .Where(x => string.IsNullOrWhiteSpace(x) == false)
                .Select(x => x.Trim())
                .ToList();

            if (aliases.Count == 0)
            {
                return keptPages;
            }

            List<KeptPropertyTypeRowModel> propertyTypes = ReadPropertyTypes(scope, aliases);
            LogUnknownAliases(aliases, propertyTypes);

            List<int> trueFalseIds = propertyTypes
                .Where(x => string.Equals(x.EditorAlias, UmbracoAliases.Boolean, StringComparison.OrdinalIgnoreCase))
                .Select(x => x.Id)
                .ToList();

            int[][] chunks = propertyTypes
                .Select(x => x.Id)
                .Chunk(_maxIdsPerQuery)
                .ToArray();

            foreach (int[] chunk in chunks)
            {
                List<int> trueFalseIdsInChunk = trueFalseIds
                    .Intersect(chunk)
                    .ToList();

                List<PagePathRowModel> pages = ReadPagesWithValue(scope, chunk, trueFalseIdsInChunk, unpublishedPagePaths);
                keptPages.AddRange(pages);
            }

            return keptPages;
        }

        private static List<KeptPropertyTypeRowModel> ReadPropertyTypes(IScope scope, List<string> aliases)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("pt.id AS Id, pt.Alias AS Alias, dt.propertyEditorAlias AS EditorAlias")
                .From("cmsPropertyType pt")
                .InnerJoin("umbracoNode tn").On("tn.id = pt.contentTypeId")
                .InnerJoin("umbracoDataType dt").On("dt.nodeId = pt.dataTypeId")
                .Where("tn.nodeObjectType = @0", _documentTypeObjectType);

            List<KeptPropertyTypeRowModel> propertyTypes = scope.Database.Fetch<KeptPropertyTypeRowModel>(sql)
                .Where(x => aliases.Contains(x.Alias, StringComparer.OrdinalIgnoreCase))
                .ToList();

            return propertyTypes;
        }

        private static List<PagePathRowModel> ReadPagesWithValue(IScope scope, int[] propertyTypeIds, List<int> trueFalseIds, Dictionary<int, string?> unpublishedPagePaths)
        {
            string current = scope.SqlContext.SqlSyntax.GetQuotedColumnName("current");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("cv.nodeId")
                .From("umbracoPropertyData pd")
                .InnerJoin("umbracoContentVersion cv").On($"cv.id = pd.versionId AND cv.{current} = 1")
                .Where("pd.propertyTypeId IN (@0)", propertyTypeIds);

            sql = PropertyValueReader.AddHasValueCondition(scope, sql, trueFalseIds);

            HashSet<int> idsWithValue = scope.Database.Fetch<int>(sql)
                .ToHashSet();

            var pages = new List<PagePathRowModel>();
            foreach (int id in idsWithValue)
            {
                bool isUnpublishedPage = unpublishedPagePaths.TryGetValue(id, out string? path);
                if (isUnpublishedPage)
                {
                    pages.Add(new PagePathRowModel { Id = id, Path = path });
                }
            }

            return pages;
        }

        private void LogUnknownAliases(List<string> aliases, List<KeptPropertyTypeRowModel> propertyTypes)
        {
            foreach (string alias in aliases)
            {
                bool isKnown = propertyTypes.Any(x => string.Equals(x.Alias, alias, StringComparison.OrdinalIgnoreCase));
                if (isKnown)
                {
                    continue;
                }

                bool isNew = _unknownAliases.TryAdd(alias, true);
                if (isNew)
                {
                    _logger.LogWarning("The property {alias} in the setting {setting} is skipped: no document type has it", alias, nameof(UnpublishedPagesConfiguration.KeepPagesWithValueIn));
                }
            }
        }
    }
}
