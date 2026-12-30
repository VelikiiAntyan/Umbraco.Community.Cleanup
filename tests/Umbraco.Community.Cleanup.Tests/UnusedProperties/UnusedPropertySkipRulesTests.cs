using Umbraco.Community.Cleanup.UnusedProperties;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.Tests.UnusedProperties
{
    public class UnusedPropertySkipRulesTests
    {
        private readonly ContentTypeRowModel _article = new() { Id = 1, Key = Guid.NewGuid(), Alias = "article" };
        private readonly PropertyTypeRowModel _title = new() { Id = 1, Alias = "heroTitle", ContentTypeId = 1, PropertyTypeGroupId = 2 };

        [Theory]
        [InlineData("SEO")]
        [InlineData("seo")]
        [InlineData(" Meta tags ")]
        [InlineData("seo/meta")]
        public void A_tab_or_group_is_skipped_by_name_and_alias(string tab)
        {
            Assert.True(IsSkipped(new UnusedPropertiesConfiguration { SkipTabs = { tab } }));
        }

        [Theory]
        [InlineData("heroTitle")]
        [InlineData("Article.HeroTitle")]
        public void A_property_is_skipped_everywhere_or_in_one_type(string property)
        {
            Assert.True(IsSkipped(new UnusedPropertiesConfiguration { SkipProperties = { property } }));
        }

        [Fact]
        public void A_type_is_skipped()
        {
            Assert.True(IsSkipped(new UnusedPropertiesConfiguration { SkipTypes = { "ARTICLE" } }));
        }

        [Fact]
        public void Other_tabs_types_and_properties_are_not_skipped()
        {
            var configuration = new UnusedPropertiesConfiguration
            {
                SkipTabs = { "Content", "" },
                SkipTypes = { "news" },
                SkipProperties = { "news.heroTitle", "hero" }
            };

            Assert.False(IsSkipped(configuration));
        }

        private bool IsSkipped(UnusedPropertiesConfiguration configuration)
        {
            var schema = new PropertySchema(
                new List<PropertyTypeRowModel> { _title },
                new List<ContentTypeRowModel> { _article },
                new List<PropertyGroupRowModel>
                {
                    new() { Id = 1, ContentTypeId = 1, Alias = "seo", Name = "SEO", Type = 1 },
                    new() { Id = 2, ContentTypeId = 1, Alias = "seo/meta", Name = "Meta tags" },
                    new() { Id = 3, ContentTypeId = 1, Alias = "content", Name = "Content", Type = 1 }
                },
                new List<DataTypeRowModel>(),
                new List<CompositionRowModel>(),
                new List<int>());

            return new UnusedPropertySkipRules(configuration).IsSkipped(_title, _article, schema);
        }
    }
}
