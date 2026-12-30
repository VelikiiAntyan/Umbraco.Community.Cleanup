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

        public void Dispose()
        {
            _site.Dispose();
        }

        [Fact]
        public void An_alias_that_is_nowhere_is_not_used()
        {
            _site.AddAssembly("Shop", "public class Code { public string Text => \"heroTitleOld\"; }");
            _site.AddFile("Views/Home.cshtml", "@Model.Value(\"hero\") <p>heroTitle</p>");
            _site.AddFile("config/map.json", "{ \"heroTitle\": \"hero title\" }");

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
        [InlineData("package.json")]
        [InlineData("appsettings-schema.json")]
        [InlineData("Shop.deps.json")]
        [InlineData("node_modules/library/map.json")]
        [InlineData("umbraco/Data/map.json")]
        [InlineData("wwwroot/map.json")]
        public void JSON_files_that_do_not_belong_to_the_code_are_not_read(string path)
        {
            _site.AddFile(path, "{ \"from\": \"heroTitle\" }");

            Assert.False(IsUsed("heroTitle"));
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
            var finder = new UnusedPropertyUseFinder(
                new CodeLiteralReader(Options.Create(scan), NullLogger<CodeLiteralReader>.Instance),
                new ViewLiteralReader(environment, NullLogger<ViewLiteralReader>.Instance),
                new ConfigurationBuilder().AddInMemoryCollection(_settings).Build(),
                environment,
                NullLogger<UnusedPropertyUseFinder>.Instance);

            return finder.GetUses(schema).IsUsed(propertyType);
        }
    }
}
