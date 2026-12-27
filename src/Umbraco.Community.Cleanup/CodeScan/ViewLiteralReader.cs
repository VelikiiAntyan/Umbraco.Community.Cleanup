using System.Diagnostics;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Logging;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public interface IViewLiteralReader
    {
        IReadOnlySet<string> GetLiterals();

        IReadOnlySet<string> GetDictionaryKeyStarts();
    }

    public class ViewLiteralReader : IViewLiteralReader
    {
        private const string _viewsFolder = "Views";
        private const string _viewFilePattern = "*.cshtml";

        private static readonly Regex _commentRegex = new Regex(@"@\*.*?\*@", RegexOptions.Compiled | RegexOptions.Singleline);
        private static readonly Regex _stringRegex = new Regex("\"(?=([^\"\\r\\n]*)\")", RegexOptions.Compiled);

        private readonly object _lock = new();
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly ILogger<ViewLiteralReader> _logger;

        private int? _signature;
        private HashSet<string> _literals = new(StringComparer.OrdinalIgnoreCase);
        private HashSet<string> _dictionaryKeyStarts = new(StringComparer.OrdinalIgnoreCase);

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

                    DictionaryKeyStartFinder.AddFromView(code, dictionaryKeyStarts);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Could not read the view {path}", file.FullName);
                }
            }

            stopwatch.Stop();
            _logger.LogInformation(
                "Read {literalCount} strings from {viewCount} views in {milliseconds} ms",
                literals.Count,
                files.Count,
                stopwatch.ElapsedMilliseconds);

            _literals = literals;
            _dictionaryKeyStarts = dictionaryKeyStarts;
            _signature = signature;
        }

        private List<FileInfo> ListViewFiles()
        {
            var files = new List<FileInfo>();
            string viewsPath = Path.Combine(_webHostEnvironment.ContentRootPath, _viewsFolder);
            if (Directory.Exists(viewsPath) == false)
            {
                return files;
            }

            var options = new EnumerationOptions
            {
                RecurseSubdirectories = true,
                IgnoreInaccessible = true
            };

            foreach (string path in Directory.EnumerateFiles(viewsPath, _viewFilePattern, options))
            {
                files.Add(new FileInfo(path));
            }

            return files;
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
