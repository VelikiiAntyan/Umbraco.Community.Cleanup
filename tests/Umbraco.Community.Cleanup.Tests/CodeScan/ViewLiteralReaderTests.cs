using Microsoft.Extensions.Logging.Abstractions;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.Tests.Site;

namespace Umbraco.Community.Cleanup.Tests.CodeScan
{
    public sealed class ViewLiteralReaderTests : IDisposable
    {
        private readonly SiteFolder _site = new();
        private readonly ViewLiteralReader _reader;

        public ViewLiteralReaderTests()
        {
            _reader = new ViewLiteralReader(_site.CreateEnvironment(), NullLogger<ViewLiteralReader>.Instance);
        }

        public void Dispose()
        {
            _site.Dispose();
        }

        [Theory]
        [InlineData("<h1>@Model.Value(\"heroTitle\")</h1>")]
        [InlineData("<a title='@Model.Value(\"heroTitle\")' href=\"/\">Home</a>")]
        [InlineData("<a title=\"@Model.Value(\"heroTitle\")\">5\" screen</a>")]
        [InlineData("@{ var text = Model.Value(@\"heroTitle\"); }")]
        [InlineData("@* old: *@ @Model.Value(\"heroTitle\") @* end *@")]
        public void Text_in_a_view_is_found(string view)
        {
            _site.AddFile("Views/Partials/Hero.cshtml", view);

            Assert.Contains("heroTitle", _reader.GetLiterals());
        }

        [Fact]
        public void Text_in_a_Razor_comment_is_not_found()
        {
            _site.AddFile("Views/Home.cshtml", "@* @Model.Value(\"heroTitle\")\n *@");

            Assert.DoesNotContain("heroTitle", _reader.GetLiterals());
        }

        [Fact]
        public void A_changed_view_is_read_again()
        {
            _site.AddFile("Views/Home.cshtml", "@Model.Value(\"oldTitle\")");
            Assert.Contains("oldTitle", _reader.GetLiterals());

            _site.AddFile("Views/Home.cshtml", "@Model.Value(\"heroTitle\")");
            Assert.Contains("heroTitle", _reader.GetLiterals());

            _site.AddFile("Views/News.cshtml", "@Model.Value(\"newsTitle\")");
            Assert.Contains("newsTitle", _reader.GetLiterals());
        }

        [Theory]
        [InlineData("@Umbraco.GetDictionaryValue(\"Search\" + name)")]
        [InlineData("@Umbraco.GetDictionaryValue($\"Search{name}\")")]
        [InlineData("@Umbraco.GetDictionaryValueOrDefault( \"Search\" + name, \"\")")]
        [InlineData("@CultureDictionary[$\"Search{name}\"]")]
        public void Start_of_a_key_that_the_view_builds_is_found(string view)
        {
            _site.AddFile("Views/Search.cshtml", view);

            Assert.Contains("Search", _reader.GetDictionaryKeyStarts());
        }
    }
}
