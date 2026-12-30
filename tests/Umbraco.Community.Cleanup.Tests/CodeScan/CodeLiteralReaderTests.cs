using Microsoft.CodeAnalysis;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.Tests.Site;

namespace Umbraco.Community.Cleanup.Tests.CodeScan
{
    public sealed class CodeLiteralReaderTests : IDisposable
    {
        private readonly SiteFolder _site = new();

        public void Dispose()
        {
            _site.Dispose();
        }

        [Theory]
        [InlineData("public string Read() => \"heroTitle\";")]
        [InlineData("public const string Alias = \"heroTitle\";")]
        [InlineData("public string Read(string alias = \"heroTitle\") => alias;")]
        [InlineData("public bool Read(string alias) => alias switch { \"heroTitle\" => true, _ => false };")]
        [InlineData("public string HeroTitle; public string Read() => nameof(HeroTitle);")]
        [InlineData("[System.ComponentModel.Description(\"heroTitle\")] public string Text;")]
        [InlineData("[System.ComponentModel.DataAnnotations.Display(Name = \"heroTitle\", Order = 1)] public string Text;")]
        [InlineData("[Aliases(1, \"text\", \"heroTitle\")] public string Text; public class AliasesAttribute : System.Attribute { public AliasesAttribute(int order, params string[] aliases) { } }")]
        public void Text_in_code_is_found(string code)
        {
            _site.AddAssembly("Shop", "public class Code { " + code + " }");

            Assert.Contains("heroTitle", CreateReader("Shop").GetLiterals());
        }

        [Theory]
        [InlineData("public (string heroTitle, int count) Read() => default;")]
        [InlineData("[System.ComponentModel.TypeConverter(typeof(heroTitle))] public string Text; public class heroTitle { }")]
        public void Names_that_the_compiler_puts_in_attributes_are_not_texts(string code)
        {
            _site.AddAssembly("Shop", "public class Code { " + code + " }");

            Assert.DoesNotContain(CreateReader("Shop").GetLiterals(), x => x.Contains("heroTitle"));
        }

        [Fact]
        public void Without_a_setting_every_assembly_that_references_Umbraco_is_scanned()
        {
            _site.AddUmbracoAssembly();
            _site.AddAssembly("Shop", "public class Code { public Umbraco.Cms.Core.Models.IContent Page; public string Text => \"inSite\"; }");
            _site.AddAssembly("Library", "public class Code { public string Text => \"inLibrary\"; }");

            IReadOnlySet<string> literals = CreateReader().GetLiterals();

            Assert.Contains("inSite", literals);
            Assert.DoesNotContain("inLibrary", literals);
            Assert.DoesNotContain(Umbraco.Cms.Core.Constants.Conventions.Content.InternalRedirectId, literals);
        }

        [Fact]
        public void A_setting_that_names_no_existing_assembly_does_not_empty_the_scan()
        {
            _site.AddUmbracoAssembly();
            _site.AddAssembly("Shop", "public class Code { public Umbraco.Cms.Core.Models.IContent Page; public string Text => \"inSite\"; }");

            Assert.Contains("inSite", CreateReader("Shpo").GetLiterals());
        }

        [Theory]
        [InlineData("dictionary[\"Search\" + name]")]
        [InlineData("dictionary[$\"Search{name}\"]")]
        [InlineData("dictionary[$\"Search{number}\"]")]
        [InlineData("dictionary[string.Format(\"Search{0}\", name)]")]
        [InlineData("GetDictionaryValue(\"Search\" + name)")]
        public void Start_of_a_key_that_the_code_builds_is_found(string read)
        {
            foreach (OptimizationLevel optimization in Enum.GetValues<OptimizationLevel>())
            {
                AddDictionaryCode("Shop" + optimization, "var text = " + read + "; return text;", optimization);

                Assert.Contains("Search", CreateReader("Shop" + optimization).GetDictionaryKeyStarts());
            }
        }

        [Fact]
        public void Start_of_a_key_in_a_variable_is_found()
        {
            AddDictionaryCode("Shop", "var key = \"Search\" + name; if (number > 0) { key = key.Trim(); } return dictionary[key];");

            Assert.Contains("Search", CreateReader("Shop").GetDictionaryKeyStarts());
        }

        [Theory]
        [InlineData("Write(\"Search\" + name); return dictionary[name];")]
        [InlineData("return dictionary[\"Sea\" + name];")]
        [InlineData("return dictionary[\"Search for \" + name];")]
        public void Other_joined_texts_are_not_starts_of_keys(string code)
        {
            AddDictionaryCode("Shop", code);

            Assert.Empty(CreateReader("Shop").GetDictionaryKeyStarts());
        }

        private void AddDictionaryCode(string assembly, string code, OptimizationLevel optimization = OptimizationLevel.Release)
        {
            _site.AddAssembly(
                assembly,
                "public class Code { public string Read(Umbraco.Cms.Core.Dictionary.ICultureDictionary dictionary, string name, int number) { " + code + " } string GetDictionaryValue(string key) => key; void Write(string text) { } }",
                optimization);
        }

        private static CodeLiteralReader CreateReader(params string[] assemblies)
        {
            var configuration = new CodeScanConfiguration { Assemblies = assemblies.ToList() };
            var reader = new CodeLiteralReader(Options.Create(configuration), NullLogger<CodeLiteralReader>.Instance);

            return reader;
        }
    }
}
