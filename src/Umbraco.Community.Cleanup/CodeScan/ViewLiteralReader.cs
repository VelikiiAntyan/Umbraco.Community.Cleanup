using System.Diagnostics;
using System.IO.Enumeration;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Logging;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public interface IViewLiteralReader
    {
        IReadOnlySet<string> GetLiterals();

        IReadOnlySet<string> GetDictionaryKeyStarts();

        // Every word of the views in its exact case, because a view reads a model by the names of its properties
        IReadOnlySet<string> GetWords();
    }

    public class ViewLiteralReader : IViewLiteralReader
    {
        private const string _viewExtension = ".cshtml";
        private const string _nodeModulesFolder = "node_modules";

        private static readonly List<string> _skippedRootFolders = new List<string> { "bin", "obj", "umbraco" };

        private static readonly Regex _commentRegex = new Regex(@"@\*.*?\*@", RegexOptions.Compiled | RegexOptions.Singleline);
        private static readonly Regex _stringRegex = new Regex("\"(?=([^\"\\r\\n]*)\")", RegexOptions.Compiled);
        private static readonly Regex _wordRegex = new Regex(@"\w+", RegexOptions.Compiled);

        private readonly object _lock = new();
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly ILogger<ViewLiteralReader> _logger;

        private readonly HashSet<string> _loggedPaths = new(StringComparer.OrdinalIgnoreCase);

        private int? _signature;
        private HashSet<string> _literals = new(StringComparer.OrdinalIgnoreCase);
        private HashSet<string> _dictionaryKeyStarts = new(StringComparer.OrdinalIgnoreCase);
        private HashSet<string> _words = new();

        public ViewLiteralReader(IWebHostEnvironment webHostEnvironment, ILogger<ViewLiteralReader> logger)
        {
            _webHostEnvironment = webHostEnvironment;
            _logger = logger;
        }

        public IReadOnlySet<string> GetLiterals()
        {
            lock (_lock)
            {
                ReadViews();

                return _literals;
            }
        }

        public IReadOnlySet<string> GetDictionaryKeyStarts()
        {
            lock (_lock)
            {
                ReadViews();

                return _dictionaryKeyStarts;
            }
        }

        public IReadOnlySet<string> GetWords()
        {
            lock (_lock)
            {
                ReadViews();

                return _words;
            }
        }

        private void ReadViews()
        {
            List<FileInfo> files = ListViewFiles();
            int signature = GetSignature(files);
            if (_signature == signature)
            {
                return;
            }

            var stopwatch = Stopwatch.StartNew();
            var literals = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var dictionaryKeyStarts = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var words = new HashSet<string>();
            bool isEveryViewRead = true;
            foreach (FileInfo file in files)
            {
                try
                {
                    string text = File.ReadAllText(file.FullName);
                    string code = _commentRegex.Replace(text, " ");
                    foreach (Match match in _stringRegex.Matches(code))
                    {
                        literals.Add(match.Groups[1].Value);
                    }

                    foreach (Match match in _wordRegex.Matches(code))
                    {
                        words.Add(match.Value);
                    }

                    DictionaryKeyStartFinder.AddFromView(code, dictionaryKeyStarts);
                }
                catch (Exception ex)
                {
                    isEveryViewRead = false;

                    bool isNew = _loggedPaths.Add(file.FullName);
                    if (isNew)
                    {
                        _logger.LogWarning(ex, "Could not read the view {path}", file.FullName);
                    }
                }
            }

            // What the views named before counts until all of them can be read again, so without a signature the next call tries it
            if (isEveryViewRead == false)
            {
                literals.UnionWith(_literals);
                dictionaryKeyStarts.UnionWith(_dictionaryKeyStarts);
                words.UnionWith(_words);
            }

            if (isEveryViewRead)
            {
                _logger.LogInformation(
                    "Read {literalCount} strings from {viewCount} views in {milliseconds} ms",
                    literals.Count,
                    files.Count,
                    stopwatch.ElapsedMilliseconds);
            }

            _literals = literals;
            _dictionaryKeyStarts = dictionaryKeyStarts;
            _words = words;
            _signature = isEveryViewRead ? signature : null;
        }

        // Umbraco and ASP.NET also find views outside the folder Views, for example in App_Plugins, Areas and Pages
        private List<FileInfo> ListViewFiles()
        {
            var options = new EnumerationOptions
            {
                RecurseSubdirectories = true,
                IgnoreInaccessible = true
            };

            string rootPath = GetFolderPath(_webHostEnvironment.ContentRootPath);
            string? webRootPath = string.IsNullOrEmpty(_webHostEnvironment.WebRootPath) ? null : GetFolderPath(_webHostEnvironment.WebRootPath);
            var files = new FileSystemEnumerable<FileInfo>(rootPath, (ref FileSystemEntry entry) => (FileInfo)entry.ToFileSystemInfo(), options)
            {
                ShouldIncludePredicate = (ref FileSystemEntry entry) => entry.IsDirectory == false && entry.FileName.EndsWith(_viewExtension, StringComparison.OrdinalIgnoreCase),
                ShouldRecursePredicate = (ref FileSystemEntry entry) => IsSkippedFolder(ref entry, webRootPath) == false
            };

            return files.ToList();
        }

        private static string GetFolderPath(string folder)
        {
            return Path.TrimEndingDirectorySeparator(Path.GetFullPath(folder));
        }

        private static bool IsSkippedFolder(ref FileSystemEntry folder, string? webRootPath)
        {
            string name = folder.FileName.ToString();
            bool isInRoot = folder.Directory.Length == folder.RootDirectory.Length;
            bool isSkippedInRoot = isInRoot && _skippedRootFolders.Contains(name, StringComparer.OrdinalIgnoreCase);

            return isSkippedInRoot
                || name.Equals(_nodeModulesFolder, StringComparison.OrdinalIgnoreCase)
                || folder.ToFullPath().Equals(webRootPath, StringComparison.OrdinalIgnoreCase);
        }

        private static int GetSignature(List<FileInfo> files)
        {
            var hash = new HashCode();
            hash.Add(files.Count);
            foreach (FileInfo file in files)
            {
                hash.Add(file.FullName, StringComparer.OrdinalIgnoreCase);
                hash.Add(file.LastWriteTimeUtc.Ticks);
                hash.Add(file.Length);
            }

            int signature = hash.ToHashCode();

            return signature;
        }
    }
}
