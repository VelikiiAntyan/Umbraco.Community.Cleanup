using System.Globalization;
using System.Text.RegularExpressions;
using NPoco;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public class UnusedPropertyLabels
    {
        private const char _areaSeparator = '_';

        private static readonly Regex _keyRegex = new Regex("#([A-Za-z0-9_]+)", RegexOptions.Compiled);

        private readonly Dictionary<string, string> _dictionaryValues;
        private readonly IDictionary<string, string> _localizedTexts;

        public UnusedPropertyLabels(Dictionary<string, string> dictionaryValues, IDictionary<string, string> localizedTexts)
        {
            _dictionaryValues = dictionaryValues;
            _localizedTexts = localizedTexts;
        }

        public static UnusedPropertyLabels Read(IScope scope, CultureInfo culture, ILocalizedTextService localizedTextService)
        {
            string keyColumn = scope.SqlContext.SqlSyntax.GetQuotedColumnName("key");
            string keyAlias = scope.SqlContext.SqlSyntax.GetQuotedColumnName("Key");

            Sql<ISqlContext> sql = scope.SqlContext.Sql()
                .Select($"d.{keyColumn} AS {keyAlias}, lt.value AS Value")
                .From("cmsDictionary d")
                .InnerJoin("cmsLanguageText lt").On("lt.UniqueId = d.id")
                .InnerJoin("umbracoLanguage l").On("l.id = lt.languageId")
                .Where("l.languageISOCode = @0", culture.Name);

            List<DictionaryValueRowModel> rows = scope.Database.Fetch<DictionaryValueRowModel>(sql);

            var dictionaryValues = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            foreach (DictionaryValueRowModel row in rows)
            {
                if (string.IsNullOrWhiteSpace(row.Value) == false)
                {
                    dictionaryValues[row.Key] = row.Value;
                }
            }

            bool isSupportedCulture = localizedTextService.GetSupportedCultures()
                .Any(x => string.Equals(x.Name, culture.Name, StringComparison.OrdinalIgnoreCase));

            IDictionary<string, string> localizedTexts = isSupportedCulture
                ? localizedTextService.GetAllStoredValues(culture)
                : new Dictionary<string, string>();

            var labels = new UnusedPropertyLabels(dictionaryValues, localizedTexts);

            return labels;
        }

        public string? GetText(string? text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return text;
            }

            string shownText = _keyRegex.Replace(text, GetKeyText);

            return shownText;
        }

        private string GetKeyText(Match match)
        {
            string key = match.Groups[1].Value;
            if (_dictionaryValues.TryGetValue(key, out string? dictionaryValue))
            {
                return dictionaryValue;
            }

            int separatorIndex = key.IndexOf(_areaSeparator);
            if (separatorIndex > 0 && separatorIndex < key.Length - 1)
            {
                string textKey = key.Substring(0, separatorIndex) + "/" + key.Substring(separatorIndex + 1);
                if (_localizedTexts.TryGetValue(textKey, out string? localizedText) && string.IsNullOrWhiteSpace(localizedText) == false)
                {
                    return localizedText;
                }
            }

            return key;
        }
    }
}
