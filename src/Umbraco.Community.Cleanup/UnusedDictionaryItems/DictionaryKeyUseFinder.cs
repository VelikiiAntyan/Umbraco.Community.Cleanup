using System.Text.RegularExpressions;
using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.UnusedDictionaryItems.Models;

namespace Umbraco.Community.Cleanup.UnusedDictionaryItems
{
    public interface IDictionaryKeyUseFinder
    {
        DictionaryKeyUses GetUses();
    }

    public class DictionaryKeyUses
    {
        private readonly IReadOnlySet<string> _codeLiterals;
        private readonly IReadOnlySet<string> _viewLiterals;
        private readonly HashSet<string> _keyPrefixes;
        private readonly List<string> _keyStarts;
        private readonly HashSet<string> _labelKeys;

        public DictionaryKeyUses(IReadOnlySet<string> codeLiterals, IReadOnlySet<string> viewLiterals, HashSet<string> keyPrefixes, List<string> keyStarts, HashSet<string> labelKeys)
        {
            _codeLiterals = codeLiterals;
            _viewLiterals = viewLiterals;
            _keyPrefixes = keyPrefixes;
            _keyStarts = keyStarts;
            _labelKeys = labelKeys;
        }

        public bool IsUsed(string key)
        {
            bool isInCode = _codeLiterals.Contains(key);
            bool isInViews = _viewLiterals.Contains(key);
            bool isBuiltFromPrefix = HasUsedPrefix(key);
            bool isBuiltFromKeyStart = _keyStarts.Any(x => key.Length > x.Length && key.StartsWith(x, StringComparison.OrdinalIgnoreCase));
            bool isInLabels = _labelKeys.Contains(DictionaryKeyUseFinder.NormalizeLabelKey(key));

            return isInCode || isInViews || isBuiltFromPrefix || isBuiltFromKeyStart || isInLabels;
        }

        private bool HasUsedPrefix(string key)
        {
            int lastPrefixEnd = key.Length - 2;
            for (int index = DictionaryKeyUseFinder.MinKeyPrefixLength - 1; index <= lastPrefixEnd; index++)
            {
                if (DictionaryKeyUseFinder.IsKeyPrefixEnding(key[index]) == false)
                {
                    continue;
                }

                string prefix = key.Substring(0, index + 1);
                if (_keyPrefixes.Contains(prefix))
                {
                    return true;
                }
            }

            return false;
        }
    }

    public class DictionaryKeyUseFinder : IDictionaryKeyUseFinder
    {
        public const int MinKeyPrefixLength = 4;

        private static readonly char[] _keyPrefixEndings = { '.', '-', '_' };
        private static readonly Regex _hashKeyRegex = new Regex(@"#([\w.]+)", RegexOptions.Compiled);
        private static readonly Regex _ufmKeyRegex = new Regex(@"\{\s*(?:#|umbLocalize\s*:)\s*([^}]+?)\s*\}", RegexOptions.Compiled | RegexOptions.IgnoreCase);

        private static readonly List<string> _labelQueries = new List<string>
        {
            "SELECT Name AS LabelText FROM cmsPropertyType WHERE Name LIKE '%#%' OR Name LIKE '%umbLocalize%'",
            "SELECT Description AS LabelText FROM cmsPropertyType WHERE Description LIKE '%#%' OR Description LIKE '%umbLocalize%'",
            "SELECT mandatoryMessage AS LabelText FROM cmsPropertyType WHERE mandatoryMessage LIKE '%#%' OR mandatoryMessage LIKE '%umbLocalize%'",
            "SELECT validationRegExpMessage AS LabelText FROM cmsPropertyType WHERE validationRegExpMessage LIKE '%#%' OR validationRegExpMessage LIKE '%umbLocalize%'",
            "SELECT text AS LabelText FROM cmsPropertyTypeGroup WHERE text LIKE '%#%' OR text LIKE '%umbLocalize%'",
            "SELECT n.text AS LabelText FROM umbracoNode n LEFT JOIN umbracoContent c ON c.nodeId = n.id WHERE c.nodeId IS NULL AND (n.text LIKE '%#%' OR n.text LIKE '%umbLocalize%')",
            "SELECT description AS LabelText FROM cmsContentType WHERE description LIKE '%#%' OR description LIKE '%umbLocalize%'",
            "SELECT config AS LabelText FROM umbracoDataType WHERE config LIKE '%#%' OR config LIKE '%umbLocalize%'"
        };

        private readonly ICodeLiteralReader _codeLiteralReader;
        private readonly IViewLiteralReader _viewLiteralReader;
        private readonly IScopeProvider _scopeProvider;

        public DictionaryKeyUseFinder(ICodeLiteralReader codeLiteralReader, IViewLiteralReader viewLiteralReader, IScopeProvider scopeProvider)
        {
            _codeLiteralReader = codeLiteralReader;
            _viewLiteralReader = viewLiteralReader;
            _scopeProvider = scopeProvider;
        }

        public DictionaryKeyUses GetUses()
        {
            IReadOnlySet<string> codeLiterals = _codeLiteralReader.GetLiterals();
            IReadOnlySet<string> viewLiterals = _viewLiteralReader.GetLiterals();
            HashSet<string> keyPrefixes = GetKeyPrefixes(codeLiterals, viewLiterals);
            HashSet<string> labelKeys = GetLabelKeys();

            List<string> keyStarts = _codeLiteralReader.GetDictionaryKeyStarts()
                .Union(_viewLiteralReader.GetDictionaryKeyStarts(), StringComparer.OrdinalIgnoreCase)
                .ToList();

            var uses = new DictionaryKeyUses(codeLiterals, viewLiterals, keyPrefixes, keyStarts, labelKeys);

            return uses;
        }

        public static bool IsKeyPrefixEnding(char character)
        {
            return _keyPrefixEndings.Contains(character);
        }

        public static string NormalizeLabelKey(string key)
        {
            string normalizedKey = key
                .Trim()
                .Replace('.', '_')
                .ToLowerInvariant();

            return normalizedKey;
        }

        private static List<string> GetKeysInLabel(string text)
        {
            var keys = new List<string>();

            string trimmedText = text.Trim();
            bool isWholeLabelKey = trimmedText.Length > 1 && trimmedText[0] == '#';
            if (isWholeLabelKey)
            {
                keys.Add(trimmedText.Substring(1));
            }

            foreach (Match match in _hashKeyRegex.Matches(text))
            {
                keys.Add(match.Groups[1].Value.TrimEnd('.'));
            }

            foreach (Match match in _ufmKeyRegex.Matches(text))
            {
                keys.Add(match.Groups[1].Value);
            }

            return keys;
        }

        private static HashSet<string> GetKeyPrefixes(IReadOnlySet<string> codeLiterals, IReadOnlySet<string> viewLiterals)
        {
            var keyPrefixes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (string literal in codeLiterals)
            {
                if (IsKeyPrefix(literal))
                {
                    keyPrefixes.Add(literal);
                }
            }

            foreach (string literal in viewLiterals)
            {
                if (IsKeyPrefix(literal))
                {
                    keyPrefixes.Add(literal);
                }
            }

            return keyPrefixes;
        }

        private static bool IsKeyPrefix(string literal)
        {
            if (literal.Length < MinKeyPrefixLength)
            {
                return false;
            }

            if (IsKeyPrefixEnding(literal[literal.Length - 1]) == false)
            {
                return false;
            }

            bool hasWhitespace = literal.Any(char.IsWhiteSpace);

            return hasWhitespace == false;
        }

        private HashSet<string> GetLabelKeys()
        {
            var labels = new List<DictionaryLabelRowModel>();
            using (IScope scope = _scopeProvider.CreateScope(autoComplete: true))
            {
                foreach (string query in _labelQueries)
                {
                    Sql<ISqlContext> sql = scope.SqlContext.Sql(query);
                    List<DictionaryLabelRowModel> rows = scope.Database.Fetch<DictionaryLabelRowModel>(sql);
                    labels.AddRange(rows);
                }
            }

            var labelKeys = new HashSet<string>();
            foreach (DictionaryLabelRowModel label in labels)
            {
                if (string.IsNullOrWhiteSpace(label.LabelText))
                {
                    continue;
                }

                foreach (string key in GetKeysInLabel(label.LabelText))
                {
                    labelKeys.Add(NormalizeLabelKey(key));
                }
            }

            return labelKeys;
        }
    }
}
