using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Community.Cleanup.UnusedProperties;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.Tests.UnusedProperties
{
    public sealed class UnusedPropertyUseFinderTests : IDisposable
    {
        private const int _card = 1;
        private const int _cardBase = 2;
        private const int _cardSettings = 3;
        private const int _article = 4;

        private readonly SiteFolder _site = new();
        private readonly Dictionary<string, string?> _settings = new();
        private readonly Guid _cardKey = Guid.NewGuid();
        private readonly Guid _cardSettingsKey = Guid.NewGuid();
        private readonly ListLogger<UnusedPropertyUseFinder> _logger = new();
        private bool _hasInMemoryModels;

        public void Dispose()
        {
            _site.Dispose();
        }

        [Fact]
        public void An_alias_that_is_nowhere_is_not_used()
        {
            _site.AddAssembly("Shop", "public class Code { public string Text => \"heroTitleOld\"; }");
            _site.AddFile("Views/Home.cshtml", "@Model.Value(\"hero\") <p>heroTitle</p>");
            _site.AddFile("config/map.json", "{ \"heroTitleOld\": \"hero title\" }");
            _settings["Shop:heroTitleOld"] = "hero title";

            Assert.False(IsUsed("heroTitle"));
        }

        [Fact]
        public void An_alias_in_code_is_used()
        {
            _site.AddAssembly("Shop", "public class Code { public string Text => \"HeroTitle\"; }");

            Assert.True(IsUsed("heroTitle"));
        }

        [Fact]
        public void An_alias_in_a_view_is_used()
        {
            _site.AddFile("Views/Home.cshtml", "@Model.Value(\"heroTitle\")");

            Assert.True(IsUsed("heroTitle"));
        }

        [Theory]
        [InlineData("map.json")]
        [InlineData("config/deep/map.json")]
        public void An_alias_that_is_a_text_in_a_JSON_file_is_used(string path)
        {
            _site.AddFile(path, "{ /* fields */ \"fields\": [ { \"from\": \"heroTitle\" }, ] }");

            Assert.True(IsUsed("heroTitle"));
        }

        [Theory]
        [InlineData("{ \"fieldMap\": { \"HeroTitle\": \"Title\" } }")]
        [InlineData("[ { \"heroTitle\": { \"target\": null } } ]")]
        public void An_alias_that_is_a_name_in_a_JSON_file_is_used(string json)
        {
            _site.AddFile("map.json", json);

            Assert.True(IsUsed("heroTitle"));
        }

        [Fact]
        public void A_JSON_file_that_cannot_be_read_is_in_the_log()
        {
            _site.AddFile("config/good.json", "{ \"title\": 1 }");
            _site.AddFile("config/map.json", "{ \"heroTitle\": ");

            Assert.False(IsUsed("heroTitle"));
            Assert.Contains("map.json", Assert.Single(_logger.Warnings));
        }

        [Theory]
        [InlineData("package.json")]
        [InlineData("umbraco-package-schema.json")]
        [InlineData("appsettings-schema.json")]
        [InlineData("Shop.deps.json")]
        [InlineData("node_modules/library/map.json")]
        [InlineData("umbraco/Data/map.json")]
        [InlineData("wwwroot/map.json")]
        public void JSON_files_that_do_not_belong_to_the_code_are_not_read(string path)
        {
            _site.AddFile(path, "{ \"from\": \"heroTitle\", \"heroText\": \"to\" }");

            Assert.False(IsUsed("heroTitle"));
            Assert.False(IsUsed("heroText"));
        }

        [Theory]
        [InlineData("Shop:TitleAlias", true)]
        [InlineData("UmbracoCommunityCleanup:UnpublishedPages:KeepPagesWithValueIn:0", true)]
        [InlineData("UmbracoCommunityCleanup:UnusedProperties:SkipTypes:0", false)]
        public void An_alias_in_a_setting_is_used(string setting, bool isUsed)
        {
            _settings[setting] = " heroTitle ";

            Assert.Equal(isUsed, IsUsed("heroTitle"));
        }

        [Theory]
        [InlineData("Shop:FieldMap:HeroTitle", true)]
        [InlineData("Shop:HeroTitle:Target", true)]
        [InlineData("Umbraco:CMS:HeroTitle:Enabled", false)]
        [InlineData("UmbracoCommunityCleanup:UnusedMedia:HeroTitle", false)]
        public void An_alias_that_is_the_name_of_a_setting_is_used(string setting, bool isUsed)
        {
            _settings[setting] = string.Empty;

            Assert.Equal(isUsed, IsUsed("heroTitle"));
        }

        [Theory]
        [InlineData("App_Plugins/Shop/shop.js", true)]
        [InlineData("App_Plugins/Shop/views/shop.html", true)]
        [InlineData("wwwroot/App_Plugins/Shop/shop.js", true)]
        [InlineData("App_Plugins/Shop/shop.css", false)]
        [InlineData("App_Plugins/UmbracoCommunityCleanup/cleanup.js", false)]
        public void A_word_in_App_Plugins_is_a_use(string path, bool isUsed)
        {
            _site.AddFile(path, "const title = content.heroTitle;");

            Assert.Equal(isUsed, IsUsed("heroTitle"));
        }

        [Theory]
        [InlineData("{=heroTitle}")]
        [InlineData("Card: { umbValue: heroTitle | truncate:30 }")]
        [InlineData("{umbContentName: heroTitle}")]
        [InlineData("{umbLink: heroTitle}")]
        [InlineData("{{ heroTitle }}")]
        [InlineData("{{$index}} {{heroTitle | ncRichText}}")]
        [InlineData("${heroTitle}")]
        [InlineData("${ hero ? hero : heroTitle.toUpperCase() }")]
        [InlineData("${ `Card: ${heroTitle}` }")]
        public void A_block_label_is_a_use_in_the_type_of_the_block(string label)
        {
            string config = GetBlockConfig(label);

            Assert.True(IsUsed("heroTitle", _card, config));
            Assert.True(IsUsed("HeroTitle", _cardBase, config));
            Assert.False(IsUsed("heroTitle", _article, config));
        }

        [Theory]
        [InlineData("heroTitle")]
        [InlineData("${ hero == 'heroTitle' ? 1 : 2 }")]
        public void Plain_text_of_a_block_label_is_not_a_use(string label)
        {
            Assert.False(IsUsed("heroTitle", _card, GetBlockConfig(label)));
        }

        [Theory]
        [InlineData("${ $settings.heroTitle }")]
        [InlineData("${heroText} ${$settings.heroTitle ? 'on' : 'off'}")]
        public void A_block_label_is_a_use_in_the_settings_of_the_block(string label)
        {
            Assert.True(IsUsed("heroTitle", _cardSettings, GetBlockConfig(label)));
        }

        [Theory]
        [InlineData("{\"includeProperties\":[{\"alias\":\"heroTitle\",\"isSystem\":false}]}", true)]
        [InlineData("{\"includeProperties\":[{\"alias\":\"heroTitle\",\"isSystem\":0}]}", true)]
        [InlineData("{\"includeProperties\":[{\"alias\":\"heroTitle\"}]}", true)]
        [InlineData("{\"includeProperties\":[{\"alias\":\"heroTitle\",\"isSystem\":true}]}", false)]
        [InlineData("not JSON", false)]
        public void A_column_of_a_collection_is_a_use(string config, bool isUsed)
        {
            Assert.Equal(isUsed, IsUsed("heroTitle", _article, config));
        }

        [Theory]
        [InlineData("umbracoNaviHide")]
        [InlineData("umbracoUrlName")]
        [InlineData("umbracoUrlAlias")]
        [InlineData("umbracoRedirect")]
        [InlineData("umbracoInternalRedirectId")]
        [InlineData("umbracoFile")]
        [InlineData("umbracoWidth")]
        [InlineData("umbracoHeight")]
        [InlineData("umbracoBytes")]
        [InlineData("umbracoExtension")]
        [InlineData("umbracoMemberComments")]
        public void Aliases_that_Umbraco_reads_are_used(string alias)
        {
            Assert.True(IsUsed(alias));
        }

        [Fact]
        public void A_property_that_the_member_can_edit_is_used()
        {
            Assert.True(IsUsed("heroTitle", memberCanEdit: true));
        }

        [Theory]
        [InlineData("heroTitle", "<h1>@Model.HeroTitle</h1>", true)]
        [InlineData("hero_text", "@foreach (var page in Model.Children<Home>()) { @(page?.Hero_text) }", true)]
        [InlineData("heroTitle", "<input asp-for=\"Hero.HeroTitle\" />", true)]
        [InlineData("heroTitle", "@if (Model is { HeroTitle: not null }) { }", true)]
        [InlineData("heroTitle", "@Hero.GetHeroTitle(Model, fallback)", true)]
        [InlineData("heroTitle", "@* @Model.HeroTitle *@", false)]
        [InlineData("heroTitle", "<p class=\"box herotitle\">@Model.HeroTitleOld</p>", false)]
        public void A_property_that_a_view_reads_from_a_model_is_used(string alias, string view, bool isUsed)
        {
            _site.AddFile("Views/Home.cshtml", view);
            Assert.False(IsUsed(alias));

            _hasInMemoryModels = true;
            Assert.Equal(isUsed, IsUsed(alias));

            _hasInMemoryModels = false;
            _site.AddAssembly("Shop", SiteModels.Generate());
            Assert.Equal(isUsed, IsUsed(alias));
        }

        [Theory]
        [InlineData("heroTitle")]
        [InlineData("hero_text")]
        [InlineData("intro")]
        [InlineData("home")]
        public void Generated_models_are_not_a_use(string alias)
        {
            _site.AddAssembly("Shop", SiteModels.Generate());

            Assert.False(IsUsed(alias));
        }

        [Theory]
        [InlineData("public string Read(Home home) => home.HeroTitle;")]
        [InlineData("public string Read(IHero hero) => hero.HeroTitle;")]
        [InlineData("public string Read(Home home) => Hero.GetHeroTitle(home, null);")]
        [InlineData("public bool Read(object page) => page is Home { HeroTitle: \"Lake\" };")]
        [InlineData("public object Read() => (System.Linq.Expressions.Expression<System.Func<Home, string>>)(x => x.HeroTitle);")]
        [InlineData("public System.Func<string> Read(Home home) => () => home.HeroTitle;")]
        [InlineData("public async System.Threading.Tasks.Task<string> Read(Home home) { await System.Threading.Tasks.Task.Yield(); return home.HeroTitle; }")]
        [InlineData("public string HeroTitle { get; set; }")]
        [InlineData("[System.CodeDom.Compiler.GeneratedCode(\"protoc\", null)] public string HeroTitle { get; set; }")]
        public void A_property_that_code_reads_from_a_model_is_used(string code)
        {
            _site.AddAssembly("Shop", SiteModels.Generate().Append("using Shop.Models; public class Code { " + code + " }"));

            Assert.True(IsUsed("heroTitle"));
            Assert.False(IsUsed("intro"));
        }

        [Theory]
        [InlineData("public string Text => HeroTitle;")]
        [InlineData("[Umbraco.Cms.Infrastructure.ModelsBuilder.ImplementPropertyType(\"heroTitle\")] public string Text => null;")]
        [InlineData("public string Text => Umbraco.Extensions.FriendlyPublishedElementExtensions.Value<string>(this, \"heroTitle\");")]
        public void The_part_of_a_model_that_a_developer_wrote_is_read(string code)
        {
            _site.AddAssembly("Shop", SiteModels.Generate().Append("namespace Shop.Models { public partial class Home { " + code + " } }"));

            Assert.True(IsUsed("heroTitle"));
            Assert.False(IsUsed("intro"));
        }

        [Theory]
        [InlineData("public string Read() => nameof(Home.HomeText);")]
        [InlineData("public string Read(dynamic home) => home.HomeText;")]
        public void A_text_with_the_name_in_the_model_is_a_use(string code)
        {
            _site.AddAssembly("Shop", SiteModels.Generate().Append("using Shop.Models; public class Code { " + code + " }"));

            Assert.True(IsUsed("home"));
            Assert.False(IsUsed("intro"));
        }

        [Fact]
        public void A_DLL_that_reads_a_model_is_scanned_without_the_setting_and_without_Umbraco()
        {
            _site.AddAssembly("Shop", SiteModels.Generate().Append("public class FirstHome { public Shop.Models.Home Home { get; set; } }"));
            _site.AddAssembly("Shop.Pages", "public class Pages : FirstHome { }");
            _site.AddAssembly("Shop.Texts", "public class Texts { public string Read(Shop.Models.Home home) => home.HeroTitle; }");
            Assert.True(IsUsed("heroTitle"));
            Assert.False(IsUsed("intro"));

            _site.AddAssembly("Shop.Last", "public class Last { public string Read(Pages pages) => pages.Home.Intro; }");
            Assert.True(IsUsed("intro"));
        }

        [Fact]
        public void A_DLL_with_an_interface_of_a_model_is_scanned()
        {
            _site.AddAssembly("Shop.Core", "public interface ITitle<T> { T HeroTitle { get; } } public class Texts { public string Read(ITitle<string> item) => item.HeroTitle; }");
            _site.AddAssembly("Shop", SiteModels.Generate().Append("namespace Shop.Models { public partial class Home : ITitle<string> { } }"));

            Assert.True(IsUsed("heroTitle"));
            Assert.False(IsUsed("intro"));
        }

        [Fact]
        public void When_the_code_can_not_be_read_every_property_of_the_models_is_used()
        {
            _site.AddAssembly("Shop", SiteModels.Generate());
            _site.AddAssembly("Shop.Texts", "public class Texts { public int Number() => 0x5A5A5A5A; public string Read(Shop.Models.Home home) => home.HeroTitle; }");
            Assert.False(IsUsed("intro"));

            string path = Path.Combine(_site.Path, "Shop.Texts.dll");
            byte[] bytes = File.ReadAllBytes(path);
            int number = bytes.AsSpan().IndexOf(new byte[] { 0x20, 0x5A, 0x5A, 0x5A, 0x5A });
            bytes[number] = 0x24;
            File.WriteAllBytes(path, bytes);

            Assert.True(IsUsed("heroTitle"));
            Assert.True(IsUsed("intro"));
            Assert.False(IsUsed("other"));
        }

        [Fact]
        public void Names_of_models_do_not_count_on_a_site_without_models()
        {
            _site.AddAssembly("Shop", "public class Card { public string HeroTitle { get; set; } public string Read() => HeroTitle; }");
            _site.AddFile("Views/Home.cshtml", "@Model.HeroTitle");

            Assert.False(IsUsed("heroTitle"));
        }

        private string GetBlockConfig(string label)
        {
            string config = JsonSerializer.Serialize(new
            {
                blocks = new[] { new { contentElementTypeKey = _cardKey, settingsElementTypeKey = _cardSettingsKey, label } }
            });

            return config;
        }

        private bool IsUsed(string alias, int typeId = _article, string? dataTypeConfig = null, bool memberCanEdit = false)
        {
            var propertyType = new PropertyTypeRowModel { Id = 10, Alias = alias, ContentTypeId = typeId };
            var schema = new PropertySchema(
                new List<PropertyTypeRowModel> { propertyType },
                new List<ContentTypeRowModel>
                {
                    new() { Id = _card, Key = _cardKey, Alias = "card", IsElement = true },
                    new() { Id = _cardBase, Key = Guid.NewGuid(), Alias = "cardBase", IsElement = true },
                    new() { Id = _cardSettings, Key = _cardSettingsKey, Alias = "cardSettings", IsElement = true },
                    new() { Id = _article, Key = Guid.NewGuid(), Alias = "article" }
                },
                new List<PropertyGroupRowModel>(),
                new List<DataTypeRowModel> { new() { Id = 20, Config = dataTypeConfig } },
                new List<CompositionRowModel> { new() { ParentContentTypeId = _cardBase, ChildContentTypeId = _card } },
                memberCanEdit ? new List<int> { propertyType.Id } : new List<int>());

            IWebHostEnvironment environment = _site.CreateEnvironment();
            var scan = new CodeScanConfiguration { Assemblies = new List<string> { "Shop" } };
            var codeLiteralReader = new CodeLiteralReader(Options.Create(scan), NullLogger<CodeLiteralReader>.Instance);
            var finder = new UnusedPropertyUseFinder(
                codeLiteralReader,
                new ViewLiteralReader(environment, NullLogger<ViewLiteralReader>.Instance),
                SiteModels.CreateSiteCheck(codeLiteralReader, _hasInMemoryModels),
                SiteModels.ShortStringHelper,
                new ConfigurationBuilder().AddInMemoryCollection(_settings).Build(),
                environment,
                _logger);

            return finder.GetUses(schema).IsUsed(propertyType);
        }
    }
}
