using System.Diagnostics;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Logging;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.UnusedMedia.Models;

namespace Umbraco.Community.Cleanup.UnusedMedia
{
    public interface IMediaCodeReader
    {
        // Every key and media path in the DLLs, the files and the settings of the site, by the place that names it
        List<MediaCodeTextsModel> ReadTexts(string mediaRootPath, string mediaFolder, CancellationToken cancellationToken);
    }

    public class MediaCodeReader : IMediaCodeReader
    {
        private const string _umbracoFolder = "umbraco";
        private const string _settingsFilePrefix = "appsettings";
        private const string _staticWebAssetsFileNamePart = ".staticwebassets.";

        private static readonly HashSet<string> _fileExtensions = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            ".cshtml",
            ".css",
            ".js",
            ".mjs",
            ".html",
            ".htm",
            ".svg",
            ".json",
            ".webmanifest",
            ".xml",
            ".config"
        };

        // uSync writes the media items themselves into its files, so every file of the site would be in use
        private static readonly HashSet<string> _skippedFolderNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "node_modules",
            "uSync"
        };

        // With dashes, or without as in a UDI
        private static readonly Regex _keyRegex = new Regex(@"[0-9a-f]{8}(-?)(?:[0-9a-f]{4}\1){3}[0-9a-f]{12}(?![0-9a-f])", RegexOptions.Compiled | RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

        private readonly object _lock = new();
        private readonly ICodeLiteralReader _codeLiteralReader;
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly IConfiguration _configuration;
        private readonly ILoggingConfiguration _loggingConfiguration;
        private readonly GlobalSettings _globalSettings;
        private readonly ILogger<MediaCodeReader> _logger;

        // Every move of a file reads the site again, so a path that can't be read is logged once per app run
        private readonly HashSet<string> _loggedPaths = new();

        private Regex? _pathRegex;
        private List<MediaCodeTextsModel>? _assemblyTexts;
        private Dictionary<string, FileTextsModel> _fileTexts = new();

        public MediaCodeReader(
            ICodeLiteralReader codeLiteralReader,
            IWebHostEnvironment webHostEnvironment,
            IConfiguration configuration,
            ILoggingConfiguration loggingConfiguration,
            IOptions<GlobalSettings> globalSettings,
            ILogger<MediaCodeReader> logger)
        {
            _codeLiteralReader = codeLiteralReader;
            _webHostEnvironment = webHostEnvironment;
            _configuration = configuration;
            _loggingConfiguration = loggingConfiguration;
            _globalSettings = globalSettings.Value;
            _logger = logger;
        }

        public List<MediaCodeTextsModel> ReadTexts(string mediaRootPath, string mediaFolder, CancellationToken cancellationToken)
        {
            lock (_lock)
            {
                _pathRegex ??= CreatePathRegex(mediaRootPath);
                _assemblyTexts ??= ReadAssemblies(mediaRootPath);
                ReadFiles(mediaRootPath, mediaFolder, cancellationToken);

                List<MediaCodeTextsModel> texts = _fileTexts.Values
                    .Select(x => x.Texts)
                    .Concat(_assemblyTexts)
                    .Concat(ReadSettings(mediaRootPath))
                    .Where(x => x.Texts.Count > 0)
                    .ToList();

                return texts;
            }
        }

        // The last folder of the media root and what follows it, so also a relative path. A slash can be escaped as in JSON or encoded as in a URL
        private static Regex CreatePathRegex(string mediaRootPath)
        {
            string rootFolder = mediaRootPath.Trim('/').Split('/').Last();
            string pattern = Regex.Escape(rootFolder) + @"(?:\\*/|%2F)((?:\\+/|[^\\""'`\s\p{Cc}?#<>&,;()\[\]{}|])*)";

            return new Regex(pattern, RegexOptions.Compiled | RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
        }

        private List<MediaCodeTextsModel> ReadAssemblies(string mediaRootPath)
        {
            var stopwatch = Stopwatch.StartNew();
            var assemblyTexts = new List<MediaCodeTextsModel>();
            foreach (KeyValuePair<string, HashSet<string>> assembly in _codeLiteralReader.ReadAllTexts())
            {
                var texts = new MediaCodeTextsModel { Kind = MediaUseKind.File, Source = assembly.Key };
                foreach (string text in assembly.Value)
                {
                    AddParsedText(text, mediaRootPath, texts.Texts);
                }

                assemblyTexts.Add(texts);
            }

            _logger.LogInformation("Unused media check read {assemblyCount} assemblies in {milliseconds} ms", assemblyTexts.Count, stopwatch.ElapsedMilliseconds);

            return assemblyTexts;
        }

        private List<MediaCodeTextsModel> ReadSettings(string mediaRootPath)
        {
            var settingTexts = new List<MediaCodeTextsModel>();
            foreach (KeyValuePair<string, string?> setting in _configuration.AsEnumerable())
            {
                var texts = new MediaCodeTextsModel { Kind = MediaUseKind.Setting, Source = setting.Key };
                AddParsedText(setting.Value ?? string.Empty, mediaRootPath, texts.Texts);
                settingTexts.Add(texts);
            }

            return settingTexts;
        }

        private void ReadFiles(string mediaRootPath, string mediaFolder, CancellationToken cancellationToken)
        {
            var stopwatch = Stopwatch.StartNew();
            int readCount = 0;
            var fileTexts = new Dictionary<string, FileTextsModel>();
            foreach ((string path, IFileInfo file) in ListFiles(mediaFolder))
            {
                cancellationToken.ThrowIfCancellationRequested();

                bool isKnown = _fileTexts.TryGetValue(path, out FileTextsModel? knownTexts)
                    && knownTexts.Length == file.Length
                    && knownTexts.LastModified == file.LastModified;

                if (isKnown)
                {
                    fileTexts[path] = knownTexts!;
                    continue;
                }

                try
                {
                    using Stream stream = file.CreateReadStream();
                    using var reader = new StreamReader(stream);
                    var texts = new MediaCodeTextsModel { Kind = MediaUseKind.File, Source = path };
                    AddTexts(reader.ReadToEnd(), mediaRootPath, texts.Texts);

                    fileTexts[path] = new FileTextsModel { Length = file.Length, LastModified = file.LastModified, Texts = texts };
                    readCount++;
                }
                catch (Exception ex)
                {
                    bool isNew = _loggedPaths.Add(path);
                    if (isNew)
                    {
                        _logger.LogWarning(ex, "Could not read {path} in the unused media check", path);
                    }

                    // What the file named before counts until it can be read again
                    if (knownTexts != null)
                    {
                        fileTexts[path] = knownTexts;
                    }
                }
            }

            _fileTexts = fileTexts;

            if (readCount > 0)
            {
                _logger.LogInformation("Unused media check read {fileCount} files of the site in {milliseconds} ms", readCount, stopwatch.ElapsedMilliseconds);
            }
        }

        private IEnumerable<(string Path, IFileInfo File)> ListFiles(string mediaFolder)
        {
            string mediaUrlFolder = _globalSettings.UmbracoMediaPath.Trim('~', '/');
            string webRootName = Path.GetFileName(Path.TrimEndingDirectorySeparator(_webHostEnvironment.WebRootPath ?? string.Empty));
            HashSet<string> skippedPaths = new[] { _webHostEnvironment.WebRootPath, mediaFolder, _loggingConfiguration.LogDirectory }
                .Where(x => string.IsNullOrEmpty(x) == false)
                .Select(x => Path.TrimEndingDirectorySeparator(Path.GetFullPath(x!)))
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            IEnumerable<(string Path, IFileInfo File)> siteFiles = ListFiles(_webHostEnvironment.ContentRootFileProvider, new[] { "bin", "obj", _umbracoFolder }, skippedPaths);
            IEnumerable<(string Path, IFileInfo File)> webFiles = ListFiles(_webHostEnvironment.WebRootFileProvider, new[] { mediaUrlFolder, _umbracoFolder }, skippedPaths)
                .Select(x => (webRootName + "/" + x.Path, x.File));

            return siteFiles.Concat(webFiles);
        }

        private IEnumerable<(string Path, IFileInfo File)> ListFiles(IFileProvider fileProvider, string[] skippedFolders, HashSet<string> skippedPaths)
        {
            var pendingFolders = new Stack<string>();
            pendingFolders.Push(string.Empty);
            while (pendingFolders.Count > 0)
            {
                string folder = pendingFolders.Pop();

                List<IFileInfo> items;
                try
                {
                    items = fileProvider.GetDirectoryContents(folder).ToList();
                }
                catch (Exception ex)
                {
                    bool isNew = _loggedPaths.Add(folder);
                    if (isNew)
                    {
                        _logger.LogWarning(ex, "Could not read the folder {folder} in the unused media check", folder);
                    }

                    continue;
                }

                foreach (IFileInfo item in items)
                {
                    string path = folder.Length == 0 ? item.Name : folder + "/" + item.Name;
                    if (item.IsDirectory == false)
                    {
                        // In development also files that the site does not serve are listed, for example those whose names start with a dot
                        if (item.Exists && IsRead(item.Name))
                        {
                            yield return (path, item);
                        }

                        continue;
                    }

                    bool isSkipped = _skippedFolderNames.Contains(item.Name)
                        || skippedFolders.Contains(path, StringComparer.OrdinalIgnoreCase)
                        || (item.PhysicalPath != null && skippedPaths.Contains(Path.TrimEndingDirectorySeparator(item.PhysicalPath)));

                    if (isSkipped == false)
                    {
                        pendingFolders.Push(path);
                    }
                }
            }
        }

        // The settings are read as the site sees them, not from their files. The list of static files names every file in the media folder
        private static bool IsRead(string fileName)
        {
            return _fileExtensions.Contains(Path.GetExtension(fileName))
                && fileName.StartsWith(_settingsFilePrefix, StringComparison.OrdinalIgnoreCase) == false
                && fileName.Contains(_staticWebAssetsFileNamePart, StringComparison.OrdinalIgnoreCase) == false;
        }

        // In a text of the code a backslash is a real one, for example in a path on the disk
        private void AddParsedText(string text, string mediaRootPath, HashSet<string> texts)
        {
            AddTexts(text, mediaRootPath, texts);
            if (text.Contains('\\'))
            {
                AddTexts(text.Replace('\\', '/'), mediaRootPath, texts);
            }
        }

        private void AddTexts(string text, string mediaRootPath, HashSet<string> texts)
        {
            foreach (Match match in _keyRegex.Matches(text))
            {
                texts.Add(Guid.Parse(match.Value).ToString());
            }

            foreach (Match match in _pathRegex!.Matches(text))
            {
                texts.Add(mediaRootPath + match.Groups[1].Value.Replace("\\", string.Empty));
            }
        }

        private class FileTextsModel
        {
            public required long Length { get; set; }

            public required DateTimeOffset LastModified { get; set; }

            public required MediaCodeTextsModel Texts { get; set; }
        }
    }
}
