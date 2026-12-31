using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.Tests.Site;

namespace Umbraco.Community.Cleanup.Tests.CodeScan
{
    public sealed class ViewLiteralReaderTests : IDisposable
    {
        private readonly SiteFolder _site = new();
        private readonly ListLogger<ViewLiteralReader> _logger = new();
        private readonly ViewLiteralReader _reader;

        public ViewLiteralReaderTests()
        {
            _reader = new ViewLiteralReader(_site.CreateEnvironment(), _logger);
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

        [Theory]
        [InlineData("App_Plugins/Shop/Views/Hero.cshtml", true)]
        [InlineData("Areas/Shop/Views/Hero.cshtml", true)]
        [InlineData("Views/bin/Umbraco/Hero.cshtml", true)]
        [InlineData("Hero.cshtml", true)]
        [InlineData("bin/Views/Hero.cshtml", false)]
        [InlineData("obj/Views/Hero.cshtml", false)]
        [InlineData("umbraco/Data/Hero.cshtml", false)]
        [InlineData("wwwroot/Hero.cshtml", false)]
        [InlineData("Client/node_modules/library/Hero.cshtml", false)]
        public void Views_are_found_in_every_folder_of_the_site(string path, bool isFound)
        {
            _site.AddFile(path, "@Model.Value(\"heroTitle\")");

            Assert.Equal(isFound, _reader.GetLiterals().Contains("heroTitle"));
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

        // The files have the same dates and sizes before and after, so only the failed read makes the next call read them again
        [Fact]
        public void A_view_that_cannot_be_read_for_a_moment_is_read_again()
        {
            _site.AddFile("Views/Home.cshtml", "@Model.Value(\"heroTitle\")");
            Assert.Contains("heroTitle", _reader.GetLiterals());

            _site.AddFile("Views/Home.cshtml", "@Model.Value(\"heroTitle\") @Model.Value(\"newsTitle\") @CultureDictionary[\"Search\" + name]");
            using (_site.LockFile("Views/Home.cshtml"))
            {
                Assert.DoesNotContain("newsTitle", _reader.GetLiterals());
                Assert.Contains("heroTitle", _reader.GetLiterals());
                Assert.Contains("heroTitle", _reader.GetWords());
            }

            Assert.Contains("newsTitle", _reader.GetLiterals());
            Assert.Contains("newsTitle", _reader.GetWords());
            Assert.Contains("Search", _reader.GetDictionaryKeyStarts());
            Assert.Contains("Home.cshtml", Assert.Single(_logger.Warnings));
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
