using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.StaticWebAssets;
using Microsoft.CodeAnalysis;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Logging;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Community.Cleanup.UnusedMedia;
using Umbraco.Community.Cleanup.UnusedMedia.Models;

namespace Umbraco.Community.Cleanup.Tests.UnusedMedia
{
    public sealed class MediaCodeReaderTests : IDisposable
    {
        private const string _path = "/media/k3x9ab2c/lake.jpg";
        private const string _key = "0a1b2c3d-1111-4222-8333-444455556666";

        private readonly SiteFolder _site = new();
        private readonly Dictionary<string, string?> _settings = new();
        private readonly MediaCodeReader _reader;

        public MediaCodeReaderTests()
        {
            _site.AddFile("appsettings.json", $"{{ \"Logo\": \"{_path}\" }}");

            _reader = CreateReader();
        }

        public void Dispose()
        {
            _site.Dispose();
        }

        [Theory]
        [InlineData("<img src=\"/media/k3x9ab2c/lake.jpg?width=500&amp;height=300\">")]
        [InlineData("<img src=\"~/media/k3x9ab2c/lake.jpg\">")]
        [InlineData("<img src='media/k3x9ab2c/lake.jpg'>")]
        [InlineData("<img src=\"https://www.example.com/MEDIA/K3X9AB2C/lake.jpg\">")]
        [InlineData("<img srcset=\"/media/other/a.jpg 1x,/media/k3x9ab2c/lake.jpg 2x\">")]
        [InlineData("<img src=\"/media/k3x9ab2c/lake view.jpg\">")]
        [InlineData("<img src=\"/media/k3x9ab2c/@name\">")]
        [InlineData(".hero { background: url(../media/k3x9ab2c/lake.jpg) }")]
        [InlineData("const image = `/media/k3x9ab2c/${name}`;")]
        [InlineData("const image = \"\\/media\\/k3x9ab2c\\/lake.jpg\";")]
        [InlineData("const json = \"{\\\"src\\\":\\\"\\\\/media\\\\/k3x9ab2c\\\\/lake.jpg\\\"}\";")]
        [InlineData("const text = 'See /media/k3x9ab2c/lake.jpg\\n';")]
        [InlineData("https://example.com/share?image=%2Fmedia%2Fk3x9ab2c%2Flake.jpg")]
        [InlineData("@Umbraco.Media(Guid.Parse(\"0a1b2c3d-1111-4222-8333-444455556666\"))")]
        [InlineData("@Umbraco.Media(\"umb://media/0a1b2c3d111142228333444455556666\")")]
        [InlineData("{ \"image\": \"umb:\\/\\/media\\/0A1B2C3D111142228333444455556666\" }")]
        [InlineData("https://example.com/share?image=umb%3A%2F%2Fmedia%2F0a1b2c3d111142228333444455556666")]
        [InlineData("<img data-key=\"0a1b2c3d111142228333444455556666\">")]
        public void Key_UDI_and_path_in_a_file_are_uses(string text)
        {
            _site.AddFile("Views/Home.cshtml", text);

            Assert.Equal(new[] { "File Views/Home.cshtml" }, FindUses());
        }

        [Theory]
        [InlineData("/media/k3x9ab2d/lake.jpg")]
        [InlineData("/media/")]
        [InlineData("/images/lake.jpg")]
        [InlineData("@media print { .lake { display: none } }")]
        [InlineData("umb://document/0a1b2c3d111142228333444455556667")]
        [InlineData("sha1-0a1b2c3d11114222833344445555666677778888")]
        [InlineData("0a1b2c3d-1111-4222-8333-444455556667")]
        public void Other_texts_are_not_uses(string text)
        {
            _site.AddFile("Views/Home.cshtml", text);

            Assert.Empty(FindUses());
        }

        [Theory]
        [InlineData("Home.cshtml")]
        [InlineData("Views/bin/Home.cshtml")]
        [InlineData("App_Plugins/Shop/shop.js")]
        [InlineData("Emails/order.html")]
        [InlineData("config/menu.json")]
        [InlineData("rewrite.xml")]
        [InlineData("web.config")]
        [InlineData("wwwroot/css/site.css")]
        [InlineData("wwwroot/js/site.mjs")]
        [InlineData("wwwroot/index.htm")]
        [InlineData("wwwroot/images/logo.svg")]
        [InlineData("wwwroot/site.webmanifest")]
        [InlineData("wwwroot/App_Plugins/Shop/shop.js")]
        public void Files_of_the_site_are_read(string path)
        {
            _site.AddFile(path, $"\"{_path}\"");

            Assert.Equal(new[] { "File " + path }, FindUses());
        }

        [Theory]
        [InlineData("bin/menu.json")]
        [InlineData("obj/menu.json")]
        [InlineData("umbraco/Data/menu.json")]
        [InlineData("Logs/log.json")]
        [InlineData("node_modules/library/index.js")]
        [InlineData("uSync/v17/Media/lake.config")]
        [InlineData("Shop.staticwebassets.endpoints.json")]
        [InlineData("appsettings.Development.json")]
        [InlineData("wwwroot/umbraco/backoffice.js")]
        [InlineData("wwwroot/media/k3x9ab2c/page.html")]
        [InlineData("files/k3x9ab2c/page.html")]
        [InlineData("wwwroot/images/lake.jpg")]
        public void Files_that_do_not_use_media_are_not_read(string path)
        {
            _site.AddFile(path, $"\"{_path}\"");

            Assert.Empty(FindUses());
        }

        [Theory]
        [InlineData("public string Logo => \"https://www.example.com/media/k3x9ab2c/lake.jpg\";")]
        [InlineData("public string Read(string name) => $\"/media/k3x9ab2c/{name}\";")]
        [InlineData("public string Logo => @\"wwwroot\\media\\k3x9ab2c\\lake.jpg\";")]
        [InlineData("public System.Guid Logo => new System.Guid(\"0a1b2c3d-1111-4222-8333-444455556666\");")]
        [InlineData("public const string Logo = \"umb://media/0a1b2c3d111142228333444455556666\";")]
        [InlineData("[System.ComponentModel.DefaultValue(\"/media/k3x9ab2c/lake.jpg\")] public string Logo;")]
        public void Key_UDI_and_path_in_the_code_are_uses(string code)
        {
            _site.AddAssembly("Library", "public class Code { " + code + " }");

            Assert.Equal(new[] { "File Library.dll" }, FindUses());
        }

        [Fact]
        public void A_path_in_a_file_inside_a_DLL_is_a_use()
        {
            _site.AddAssembly("Library", new[] { "public class Code { }" }, OptimizationLevel.Release, $"<img src=\"{_path}\">");

            Assert.Equal(new[] { "File Library.dll" }, FindUses());
        }

        [Fact]
        public void A_path_in_a_setting_is_a_use()
        {
            _settings["Shop:Logo"] = "https://www.example.com" + _path;

            Assert.Equal(new[] { "Setting Shop:Logo" }, FindUses(CreateReader()));
        }

        [Fact]
        public void A_changed_file_is_read_again()
        {
            _site.AddFile("wwwroot/css/site.css", "body { color: black }");
            Assert.Empty(FindUses());

            _site.AddFile("wwwroot/css/site.css", $"body {{ background: url({_path}) }}");
            Assert.Equal(new[] { "File wwwroot/css/site.css" }, FindUses());

            File.Delete(Path.Combine(_site.Path, "wwwroot/css/site.css"));
            Assert.Empty(FindUses());
        }

        [Fact]
        public void A_file_that_cannot_be_read_for_a_moment_keeps_its_uses()
        {
            _site.AddFile("wwwroot/css/site.css", $"body {{ background: url({_path}) }}");
            Assert.Single(FindUses());

            string path = Path.Combine(_site.Path, "wwwroot/css/site.css");
            File.AppendAllText(path, " p { color: black }");
            using (_site.LockFile("wwwroot/css/site.css"))
            {
                Assert.Single(FindUses());
            }

            File.WriteAllText(path, "p { color: black }");
            Assert.Empty(FindUses());
        }

        [Fact]
        public void A_file_that_cannot_be_read_is_logged_once()
        {
            _site.AddFile("Views/Home.cshtml", _path);
            _site.AddFile("wwwroot/site.css", _path);
            var logger = new ListLogger<MediaCodeReader>();
            MediaCodeReader reader = CreateReader(logger: logger);

            using (_site.LockFile("Views/Home.cshtml"))
            using (_site.LockFile("wwwroot/site.css"))
            {
                Assert.Empty(FindUses(reader));
                Assert.Empty(FindUses(reader));
            }

            Assert.Equal(2, logger.Warnings.Count);
            Assert.Contains(logger.Warnings, x => x.Contains("Views/Home.cshtml"));
            Assert.Contains(logger.Warnings, x => x.Contains("wwwroot/site.css"));
            Assert.Equal(2, FindUses(reader).Count);
        }

        // In development the list of static files also names files that the site does not serve: a name with a dot at the start, a file deleted after the build
        [Fact]
        public void A_listed_file_that_does_not_exist_is_skipped_without_a_warning()
        {
            _site.AddFile("wwwroot/.eslintrc.json", $"\"{_path}\"");
            _site.AddFile("wwwroot/site.css", $"body {{ background: url({_path}) }}");

            IWebHostEnvironment environment = _site.CreateEnvironment();
            UseStaticWebAssets(environment, ".eslintrc.json", "deleted.js", "site.css");
            Assert.Equal(3, environment.WebRootFileProvider.GetDirectoryContents(string.Empty).Count());

            var logger = new ListLogger<MediaCodeReader>();
            Assert.Equal(new[] { "File wwwroot/site.css" }, FindUses(CreateReader(environment, logger)));
            Assert.Empty(logger.Warnings);
        }

        [Theory]
        [InlineData("/", "url(/k3x9ab2c/lake.jpg)")]
        [InlineData("/shop/media/", "url(~/media/k3x9ab2c/lake.jpg)")]
        [InlineData("/shop/media/", "url(/shop/media/k3x9ab2c/lake.jpg)")]
        [InlineData("/shop/files/", "umb://media/0a1b2c3d111142228333444455556666")]
        public void The_media_folder_can_have_another_URL(string mediaRootPath, string text)
        {
            _site.AddFile("wwwroot/css/site.css", text);

            Assert.Equal(new[] { "File wwwroot/css/site.css" }, FindUses(mediaRootPath: mediaRootPath));
        }

        private void UseStaticWebAssets(IWebHostEnvironment environment, params string[] fileNames)
        {
            var manifest = new
            {
                ContentRoots = new[] { environment.WebRootPath + Path.DirectorySeparatorChar },
                Root = new
                {
                    Children = fileNames.ToDictionary(x => x, x => new { Asset = new { ContentRootIndex = 0, SubPath = x } })
                }
            };

            string manifestPath = Path.Combine(_site.Path, "Site.staticwebassets.runtime.json");
            File.WriteAllText(manifestPath, JsonSerializer.Serialize(manifest));

            IConfiguration configuration = new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?> { [WebHostDefaults.StaticWebAssetsKey] = manifestPath })
                .Build();

            StaticWebAssetsLoader.UseStaticWebAssets(environment, configuration);
        }

        private MediaCodeReader CreateReader(IWebHostEnvironment? environment = null, ILogger<MediaCodeReader>? logger = null)
        {
            var reader = new MediaCodeReader(
                new CodeLiteralReader(Options.Create(new CodeScanConfiguration()), NullLogger<CodeLiteralReader>.Instance),
                environment ?? _site.CreateEnvironment(),
                new ConfigurationBuilder().AddInMemoryCollection(_settings).Build(),
                new LoggingConfiguration(Path.Combine(_site.Path, "Logs")),
                Options.Create(new GlobalSettings()),
                logger ?? NullLogger<MediaCodeReader>.Instance);

            return reader;
        }

        private List<string> FindUses(MediaCodeReader? reader = null, string mediaRootPath = "/media/")
        {
            var finder = new MediaReferenceFinder(
                new List<MediaLookupRowModel> { new() { Id = 1, UniqueId = new Guid(_key), Path = mediaRootPath + "k3x9ab2c/lake.jpg" } },
                mediaRootPath);

            var uses = new List<string>();
            foreach (MediaCodeTextsModel place in (reader ?? _reader).ReadTexts(mediaRootPath, Path.Combine(_site.Path, "files"), CancellationToken.None))
            {
                var ids = new HashSet<int>();
                foreach (string text in place.Texts)
                {
                    finder.FindIds(text, ids);
                }

                if (ids.Count > 0)
                {
                    uses.Add($"{place.Kind} {place.Source}");
                }
            }

            return uses;
        }
    }
}
