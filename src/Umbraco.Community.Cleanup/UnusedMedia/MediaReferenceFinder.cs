using Umbraco.Community.Cleanup.References;
using Umbraco.Community.Cleanup.UnusedMedia.Models;

namespace Umbraco.Community.Cleanup.UnusedMedia
{
    public class MediaReferenceFinder : IReferenceFinder
    {
        private const string _mediaUdiPrefix = "umb://media/";
        private const string _escapedSlash = "\\/";
        private const string _encodedSlash = "%2f";

        private static readonly char[] _pathEndCharacters = { '"', '\'', ' ', '\t', '\r', '\n', '?', '#', '<', '>', '\\', '&', ',', ';', ')', '(', '[', ']', '{', '}', '|' };

        private readonly string _mediaRootPath;
        private readonly EntityKeyFinder _keyFinder;
        private readonly HashSet<int> _mediaIds = new();
        private readonly Dictionary<string, List<MediaFileModel>> _mediaFilesByFolder = new(StringComparer.OrdinalIgnoreCase);

        public MediaReferenceFinder(IEnumerable<MediaLookupRowModel> mediaRows, string mediaRootPath)
        {
            _mediaRootPath = mediaRootPath;

            var mediaIdsByKey = new Dictionary<Guid, int>();
            foreach (MediaLookupRowModel mediaRow in mediaRows)
            {
                mediaIdsByKey[mediaRow.UniqueId] = mediaRow.Id;
                _mediaIds.Add(mediaRow.Id);
                AddMediaFile(mediaRow);

                if (mediaRow.Id > MaxMediaId)
                {
                    MaxMediaId = mediaRow.Id;
                }
            }

            _keyFinder = new EntityKeyFinder(_mediaUdiPrefix, mediaIdsByKey);
        }

        public int MaxMediaId { get; private set; }

        public bool IsKnownId(int id)
        {
            bool isMediaId = _mediaIds.Contains(id);

            return isMediaId;
        }

        public void FindIds(string? value, HashSet<int> mediaIds)
        {
            if (string.IsNullOrEmpty(value))
            {
                return;
            }

            string text = value;
            if (text.Contains(_escapedSlash, StringComparison.Ordinal))
            {
                text = text.Replace(_escapedSlash, "/");
            }

            _keyFinder.FindDashedKeys(text, mediaIds);
            _keyFinder.FindUdis(text, mediaIds);
            FindFilePaths(text, mediaIds);

            bool hasEncodedSlash = text.Contains(_encodedSlash, StringComparison.OrdinalIgnoreCase);
            if (hasEncodedSlash)
            {
                string decodedText = Uri.UnescapeDataString(text);
                _keyFinder.FindUdis(decodedText, mediaIds);
                FindFilePaths(decodedText, mediaIds);
            }
        }

        private void AddMediaFile(MediaLookupRowModel mediaRow)
        {
            if (string.IsNullOrEmpty(mediaRow.Path))
            {
                return;
            }

            int rootIndex = mediaRow.Path.IndexOf(_mediaRootPath, StringComparison.OrdinalIgnoreCase);
            if (rootIndex < 0)
            {
                return;
            }

            string relativePath = mediaRow.Path.Substring(rootIndex + _mediaRootPath.Length);
            int lastSlashIndex = relativePath.LastIndexOf('/');
            if (lastSlashIndex == 0)
            {
                return;
            }

            string folder = string.Empty;
            if (lastSlashIndex > 0)
            {
                folder = relativePath.Substring(0, lastSlashIndex);
            }

            string fileName = relativePath.Substring(lastSlashIndex + 1);
            bool isEmptyRootFile = folder.Length == 0 && fileName.Length == 0;
            if (isEmptyRootFile)
            {
                return;
            }

            if (_mediaFilesByFolder.TryGetValue(folder, out List<MediaFileModel>? files) == false)
            {
                files = new List<MediaFileModel>();
                _mediaFilesByFolder[folder] = files;
            }

            files.Add(new MediaFileModel { MediaId = mediaRow.Id, FileName = fileName });
        }

        private void FindFilePaths(string text, HashSet<int> mediaIds)
        {
            int searchIndex = 0;
            while (searchIndex < text.Length)
            {
                int rootIndex = text.IndexOf(_mediaRootPath, searchIndex, StringComparison.OrdinalIgnoreCase);
                if (rootIndex < 0)
                {
                    return;
                }

                int start = rootIndex + _mediaRootPath.Length;
                int end = text.IndexOfAny(_pathEndCharacters, start);
                if (end < 0)
                {
                    end = text.Length;
                }

                searchIndex = start;

                string relativePath = text.Substring(start, end - start);
                int lastSlashIndex = relativePath.LastIndexOf('/');
                if (lastSlashIndex == 0)
                {
                    continue;
                }

                string folder = string.Empty;
                if (lastSlashIndex > 0)
                {
                    folder = relativePath.Substring(0, lastSlashIndex);
                }

                string fileName = relativePath.Substring(lastSlashIndex + 1);
                AddMatchingFiles(folder, fileName, mediaIds);
            }
        }

        private void AddMatchingFiles(string folder, string fileName, HashSet<int> mediaIds)
        {
            if (_mediaFilesByFolder.TryGetValue(folder, out List<MediaFileModel>? files) == false)
            {
                return;
            }

            string decodedFileName = Uri.UnescapeDataString(fileName);
            List<MediaFileModel> sameNameFiles = files
                .Where(x => string.Equals(x.FileName, decodedFileName, StringComparison.OrdinalIgnoreCase))
                .ToList();

            bool isRootFolder = folder.Length == 0;
            if (isRootFolder)
            {
                foreach (MediaFileModel file in sameNameFiles)
                {
                    mediaIds.Add(file.MediaId);
                }

                return;
            }

            if (files.Count == 1)
            {
                mediaIds.Add(files[0].MediaId);
                return;
            }

            List<MediaFileModel> matchingFiles = sameNameFiles.Count > 0 ? sameNameFiles : files;
            foreach (MediaFileModel file in matchingFiles)
            {
                mediaIds.Add(file.MediaId);
            }
        }
    }
}
