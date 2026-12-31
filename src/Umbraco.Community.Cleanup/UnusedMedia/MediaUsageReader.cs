using Microsoft.Extensions.Options;
using NPoco;
using Umbraco.Cms.Core.IO;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.References;
using Umbraco.Community.Cleanup.UnusedMedia.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.UnusedMedia
{
    public interface IMediaUsageReader
    {
        MediaReferenceFinder CreateFinder(IScope scope, IEnumerable<int>? mediaIds);

        HashSet<(int MediaId, int OwnerId)> FindValueUses(IScope scope, MediaReferenceFinder finder, DateTime? changedSinceUtc, CancellationToken cancellationToken);

        HashSet<(int MediaId, int OwnerId)> FindRelationUses(IScope scope, MediaReferenceFinder finder, CancellationToken cancellationToken);

        // Uses in the texts of the dictionary items, in the settings of Umbraco and in the extra tables from the settings of the plugin
        HashSet<(int MediaId, string Source, MediaUseKind Kind)> FindSourceUses(IScope scope, MediaReferenceFinder finder, CancellationToken cancellationToken);

        HashSet<(int MediaId, string Source, MediaUseKind Kind)> FindCodeUses(MediaReferenceFinder finder, CancellationToken cancellationToken);
    }

    public class MediaUsageReader : IMediaUsageReader
    {
        private const int _maxParametersPerQuery = 2000;
        private const int _maxFoldersPerQuery = 100;
        private const int _maxFoldersToSearch = 500;
        private const string _urlSeparator = "/";

        private readonly UnusedMediaConfiguration _configuration;
        private readonly MediaFileManager _mediaFileManager;
        private readonly IExtraSourceReader _extraSourceReader;
        private readonly IMediaCodeReader _mediaCodeReader;

        public MediaUsageReader(
            IOptions<UnusedMediaConfiguration> configuration,
            MediaFileManager mediaFileManager,
            IExtraSourceReader extraSourceReader,
            IMediaCodeReader mediaCodeReader)
        {
            _configuration = configuration.Value;
            _mediaFileManager = mediaFileManager;
            _extraSourceReader = extraSourceReader;
            _mediaCodeReader = mediaCodeReader;
        }

        public MediaReferenceFinder CreateFinder(IScope scope, IEnumerable<int>? mediaIds)
        {
            string mediaRootPath = GetMediaRootPath();
            List<MediaLookupRowModel> mediaRows = ReadMedia(scope, mediaIds);
            if (mediaIds != null)
            {
                mediaRows = AddMediaInSameFolders(scope, mediaRows, mediaRootPath);
            }

            var finder = new MediaReferenceFinder(mediaRows, mediaRootPath);

            return finder;
        }

        private List<MediaLookupRowModel> AddMediaInSameFolders(IScope scope, List<MediaLookupRowModel> mediaRows, string mediaRootPath)
        {
            var folderPaths = new HashSet<string>(StringComparer.Ordinal);
            foreach (MediaLookupRowModel mediaRow in mediaRows)
            {
                string? folderPath = GetFolderPath(mediaRow.Path, mediaRootPath);
                if (folderPath != null)
                {
                    folderPaths.Add(folderPath);
                }
            }

            if (folderPaths.Count == 0)
            {
                return mediaRows;
            }

            if (folderPaths.Count > _maxFoldersToSearch)
            {
                List<MediaLookupRowModel> allRows = ReadMedia(scope, null);

                return allRows;
            }

            var rowsById = new Dictionary<int, MediaLookupRowModel>();
            foreach (MediaLookupRowModel mediaRow in mediaRows)
            {
                rowsById[mediaRow.Id] = mediaRow;
            }

            string[][] chunks = folderPaths
                .Chunk(_maxFoldersPerQuery)
                .ToArray();

            foreach (string[] chunk in chunks)
            {
                var conditions = new List<string>();
                var parameters = new List<object>();
                foreach (string folderPath in chunk)
                {
                    conditions.Add($"mv.path LIKE @{parameters.Count}");
                    parameters.Add(ToLikePrefix(folderPath));
                }

                string folderCondition = "(" + string.Join(" OR ", conditions) + ")";
                Sql<ISqlContext> sql = BuildMediaSql(scope)
                    .Where(folderCondition, parameters.ToArray());

                List<MediaLookupRowModel> folderRows = scope.Database.Fetch<MediaLookupRowModel>(sql);
                foreach (MediaLookupRowModel folderRow in folderRows)
                {
                    rowsById[folderRow.Id] = folderRow;
                }
            }

            List<MediaLookupRowModel> rows = rowsById.Values.ToList();

            return rows;
        }

        private static string? GetFolderPath(string? filePath, string mediaRootPath)
        {
            if (string.IsNullOrEmpty(filePath))
            {
                return null;
            }

            int rootIndex = filePath.IndexOf(mediaRootPath, StringComparison.OrdinalIgnoreCase);
            if (rootIndex < 0)
            {
                return null;
            }

            int lastSlashIndex = filePath.LastIndexOf('/');
            bool isInRootFolder = lastSlashIndex <= rootIndex + mediaRootPath.Length;
            if (isInRootFolder)
            {
                return null;
            }

            string folderPath = filePath.Substring(0, lastSlashIndex + 1);

            return folderPath;
        }

        private static string ToLikePrefix(string text)
        {
            string likeText = text
                .Replace("[", "_")
                .Replace("%", "_");

            string likePrefix = likeText + "%";

            return likePrefix;
        }

        private string GetMediaRootPath()
        {
            string rootUrl = _mediaFileManager.FileSystem.GetUrl(string.Empty);
            string rootPath = rootUrl;

            bool isAbsoluteUrl = Uri.TryCreate(rootUrl, UriKind.Absolute, out Uri? absoluteUrl);
            bool isWebUrl = isAbsoluteUrl && (absoluteUrl!.Scheme == Uri.UriSchemeHttp || absoluteUrl.Scheme == Uri.UriSchemeHttps);
            if (isWebUrl)
            {
                rootPath = absoluteUrl!.AbsolutePath;
            }

            if (rootPath.StartsWith(_urlSeparator, StringComparison.Ordinal) == false)
            {
                rootPath = _urlSeparator + rootPath;
            }

            if (rootPath.EndsWith(_urlSeparator, StringComparison.Ordinal) == false)
            {
                rootPath = rootPath + _urlSeparator;
            }

            return rootPath;
        }

        private List<MediaLookupRowModel> ReadMedia(IScope scope, IEnumerable<int>? mediaIds)
        {
            if (mediaIds == null)
            {
                Sql<ISqlContext> allMediaSql = BuildMediaSql(scope);
                List<MediaLookupRowModel> allRows = scope.Database.Fetch<MediaLookupRowModel>(allMediaSql);

                return allRows;
            }

            var rows = new List<MediaLookupRowModel>();
            int[][] chunks = mediaIds
                .Distinct()
                .Chunk(_maxParametersPerQuery)
                .ToArray();

            foreach (int[] chunk in chunks)
            {
                Sql<ISqlContext> chunkSql = BuildMediaSql(scope)
                    .Where("n.id IN (@0)", chunk);

                rows.AddRange(scope.Database.Fetch<MediaLookupRowModel>(chunkSql));
            }

            return rows;
        }

        private static Sql<ISqlContext> BuildMediaSql(IScope scope)
        {
            string current = scope.SqlContext.SqlSyntax.GetQuotedColumnName("current");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("n.id AS Id, n.uniqueId AS UniqueId, mv.path AS Path")
                .From("umbracoNode n")
                .LeftJoin("umbracoContentVersion cv").On($"cv.nodeId = n.id AND cv.{current} = 1")
                .LeftJoin("umbracoMediaVersion mv").On("mv.id = cv.id")
                .Where("n.nodeObjectType = @0", UmbracoConstants.ObjectTypes.Media);

            return sql;
        }

        public HashSet<(int MediaId, int OwnerId)> FindValueUses(IScope scope, MediaReferenceFinder finder, DateTime? changedSinceUtc, CancellationToken cancellationToken)
        {
            HashSet<(int MediaId, int OwnerId)> uses = SavedValueReader.FindUses(scope, finder, changedSinceUtc, cancellationToken);

            return uses;
        }

        public HashSet<(int MediaId, int OwnerId)> FindRelationUses(IScope scope, MediaReferenceFinder finder, CancellationToken cancellationToken)
        {
            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select("r.childId AS MediaId, r.parentId AS OwnerId")
                .From("umbracoRelation r")
                .InnerJoin("umbracoRelationType rt").On("rt.id = r.relType")
                .Where("rt.isDependency = 1");

            var uses = new HashSet<(int MediaId, int OwnerId)>();
            foreach (MediaRelationRowModel row in scope.Database.Query<MediaRelationRowModel>(sql))
            {
                cancellationToken.ThrowIfCancellationRequested();

                bool isMediaUse = row.MediaId != row.OwnerId && finder.IsKnownId(row.MediaId);
                if (isMediaUse)
                {
                    uses.Add((row.MediaId, row.OwnerId));
                }
            }

            return uses;
        }

        public HashSet<(int MediaId, string Source, MediaUseKind Kind)> FindSourceUses(IScope scope, MediaReferenceFinder finder, CancellationToken cancellationToken)
        {
            var uses = new HashSet<(int MediaId, string Source, MediaUseKind Kind)>();
            foreach ((int mediaId, string dictionaryKey) in DictionaryTextReader.FindUses(scope, finder, cancellationToken))
            {
                uses.Add((mediaId, dictionaryKey, MediaUseKind.DictionaryItem));
            }

            foreach ((int mediaId, string name, UmbracoSettingKind settingKind) in UmbracoSettingReader.FindUses(scope, finder, cancellationToken))
            {
                uses.Add((mediaId, name, GetUseKind(settingKind)));
            }

            foreach ((int mediaId, string source) in _extraSourceReader.FindUses(scope, _configuration.ExtraSources, finder, cancellationToken))
            {
                uses.Add((mediaId, source, MediaUseKind.Table));
            }

            return uses;
        }

        private static MediaUseKind GetUseKind(UmbracoSettingKind settingKind)
        {
            MediaUseKind kind = settingKind switch
            {
                UmbracoSettingKind.User => MediaUseKind.User,
                UmbracoSettingKind.UserGroup => MediaUseKind.UserGroup,
                UmbracoSettingKind.DataType => MediaUseKind.DataType,
                _ => MediaUseKind.ContentType
            };

            return kind;
        }

        public HashSet<(int MediaId, string Source, MediaUseKind Kind)> FindCodeUses(MediaReferenceFinder finder, CancellationToken cancellationToken)
        {
            string mediaFolder = _mediaFileManager.FileSystem.GetFullPath(string.Empty);

            var uses = new HashSet<(int MediaId, string Source, MediaUseKind Kind)>();
            var ids = new HashSet<int>();
            foreach (MediaCodeTextsModel place in _mediaCodeReader.ReadTexts(GetMediaRootPath(), mediaFolder, cancellationToken))
            {
                ids.Clear();
                foreach (string text in place.Texts)
                {
                    finder.FindIds(text, ids);
                }

                foreach (int id in ids)
                {
                    uses.Add((id, place.Source, place.Kind));
                }
            }

            return uses;
        }
    }
}
