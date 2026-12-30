using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Strings;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Controllers;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Community.Cleanup.UnusedProperties;
using Umbraco.Community.Cleanup.UnusedProperties.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.Tests.UnusedProperties
{
    [Collection(nameof(UmbracoCollection))]
    public class UnusedPropertiesTests(UmbracoSite site)
    {
        private const string _allCultures = "*";

        private readonly IContentService _contentService = site.Get<IContentService>();

        [Fact]
        public async Task Only_the_property_without_a_use_is_listed_and_removed()
        {
            IPropertyType unused = await site.NewProperty(UmbracoSite.NewName());
            IPropertyType used = await site.NewProperty("propertyInCode");
            ContentType type = await site.AddDocumentType(unused, used);

            Assert.NotNull(await FindListed(unused));
            Assert.Null(await FindListed(used));

            List<DeleteUnusedPropertyResultModel> results = await site.Get<IUnusedPropertiesService>()
                .Delete(new[] { unused.Key, used.Key }, UmbracoSite.UserKey);

            Assert.Equal(new[] { DeleteUnusedPropertyStatus.Removed, DeleteUnusedPropertyStatus.InUse }, results.Select(x => x.Status));
            Assert.Equal(new[] { used.Alias }, site.Get<IContentTypeService>().Get(type.Key)!.PropertyTypes.Select(x => x.Alias));
        }

        [Fact]
        public async Task A_property_with_a_use_that_is_newer_than_the_analysis_is_not_removed()
        {
            IPropertyType property = await site.NewProperty(UmbracoSite.NewName());
            await site.AddDocumentType(property);
            Assert.NotNull(await FindListed(property));

            site.AddView($"@Model.Value(\"{property.Alias}\")");

            Assert.Equal(DeleteUnusedPropertyStatus.InUse, await Delete(property));
        }

        [Fact]
        public async Task A_block_label_in_a_data_type_is_a_use()
        {
            IPropertyType property = await site.NewProperty(UmbracoSite.NewName());
            IPropertyType settingsProperty = await site.NewProperty(UmbracoSite.NewName());
            ContentType card = await AddElementType(property);
            ContentType cardSettings = await AddElementType(settingsProperty);
            await AddBlockList(card, cardSettings, $"{{={property.Alias}}} ${{ $settings.{settingsProperty.Alias} }}");

            Assert.Null(await FindListed(property));
            Assert.Null(await FindListed(settingsProperty));
            Assert.Equal(DeleteUnusedPropertyStatus.InUse, await Delete(settingsProperty));
        }

        [Fact]
        public async Task A_property_that_the_member_can_edit_is_used()
        {
            IPropertyType canEdit = await site.NewProperty(UmbracoSite.NewName());
            IPropertyType other = await site.NewProperty(UmbracoSite.NewName());
            var type = new MemberType(site.Get<IShortStringHelper>(), UmbracoConstants.System.Root) { Alias = UmbracoSite.NewName("type"), Name = "Made up" };
            UmbracoSite.AddProperties(type, canEdit, other);
            type.SetMemberCanEditProperty(canEdit.Alias, true);
            Assert.True((await site.Get<IMemberTypeService>().CreateAsync(type, UmbracoSite.UserKey)).Success);

            Assert.Null(await FindListed(canEdit));
            Assert.NotNull(await FindListed(other));
        }

        [Fact]
        public async Task Saved_values_of_the_draft_and_of_the_published_page_are_counted()
        {
            IPropertyType text = await site.NewProperty(UmbracoSite.NewName());
            IPropertyType publishedText = await site.NewProperty(UmbracoSite.NewName());
            IPropertyType emptyText = await site.NewProperty(UmbracoSite.NewName());
            IPropertyType isOn = await site.NewProperty(UmbracoSite.NewName(), UmbracoConstants.DataTypes.Guids.CheckboxGuid);
            IPropertyType isOff = await site.NewProperty(UmbracoSite.NewName(), UmbracoConstants.DataTypes.Guids.CheckboxGuid);
            ContentType type = await site.AddDocumentType(text, publishedText, emptyText, isOn, isOff);

            IContent page = _contentService.Create("Page", UmbracoConstants.System.Root, type.Alias);
            page.SetValue(text.Alias, "Lake");
            page.SetValue(publishedText.Alias, "Lake");
            page.SetValue(emptyText.Alias, "[]");
            page.SetValue(isOn.Alias, 1);
            page.SetValue(isOff.Alias, 0);
            _contentService.Save(page);
            Assert.True(_contentService.Publish(page, new[] { _allCultures }).Success);
            page.SetValue(publishedText.Alias, null);
            _contentService.Save(page);

            Assert.Equal(1, (await FindListed(text))!.DirectItems);
            Assert.Equal(1, (await FindListed(publishedText))!.DirectItems);
            Assert.Equal(0, (await FindListed(emptyText))!.DirectItems);
            Assert.Equal(1, (await FindListed(isOn))!.DirectItems);
            Assert.Equal(0, (await FindListed(isOff))!.DirectItems);
        }

        [Fact]
        public async Task Values_in_blocks_are_counted()
        {
            IPropertyType title = await site.NewProperty(UmbracoSite.NewName());
            IPropertyType emptyTitle = await site.NewProperty(UmbracoSite.NewName());
            ContentType card = await AddElementType(title, emptyTitle);
            IDataType blockList = await AddBlockList(card, null, "Card");
            IPropertyType cards = await site.NewProperty(UmbracoSite.NewName(), blockList.Key);
            ContentType type = await site.AddDocumentType(cards);

            Guid blockKey = Guid.NewGuid();
            IContent page = _contentService.Create("Page", UmbracoConstants.System.Root, type.Alias);
            page.SetValue(cards.Alias, JsonSerializer.Serialize(new
            {
                layout = new Dictionary<string, object> { ["Umbraco.BlockList"] = new[] { new { contentKey = blockKey } } },
                contentData = new[] { new { key = blockKey, contentTypeKey = card.Key, values = new[] { new { alias = title.Alias, value = "Lake" } } } },
                settingsData = Array.Empty<object>(),
                expose = Array.Empty<object>()
            }));
            _contentService.Save(page);

            UnusedPropertyResponseModel? listed = await FindListed(title);
            Assert.Equal(1, listed!.BlockItems);
            Assert.True(listed.HasValues);
            Assert.False((await FindListed(emptyTitle))!.HasValues);
        }

        [Fact]
        public async Task Nothing_is_removed_while_the_models_are_built_in_memory()
        {
            IPropertyType property = await site.NewProperty(UmbracoSite.NewName());
            await site.AddDocumentType(property);
            Assert.NotNull(await FindListed(property));

            var siteCheck = new UnusedPropertiesSiteCheck(
                new InMemoryModelFactory(),
                site.Get<IOptions<ModelsBuilderSettings>>(),
                site.Get<IOptions<DeliveryApiSettings>>());
            var controller = new UnusedPropertiesController(
                site.Get<IUnusedPropertiesService>(),
                site.Get<IUnusedPropertiesAnalysisService>(),
                siteCheck,
                site.Get<IAnalysisHistoryService>(),
                site.Get<IBackOfficeSecurityAccessor>());

            IActionResult result = await controller.DeleteUnusedProperties(new DeleteUnusedPropertiesRequestModel { Ids = { property.Key } });

            Assert.IsType<BadRequestResult>(result);
            Assert.NotNull(await FindListed(property));
        }

        private async Task<ContentType> AddElementType(params IPropertyType[] properties)
        {
            ContentType type = site.NewDocumentType(properties);
            type.IsElement = true;
            await site.Save(type);

            return type;
        }

        private async Task<IDataType> AddBlockList(ContentType card, ContentType? settings, string label)
        {
            var block = new Dictionary<string, object?>
            {
                ["contentElementTypeKey"] = card.Key,
                ["settingsElementTypeKey"] = settings?.Key,
                ["label"] = label
            };

            return await site.AddDataType(
                UmbracoConstants.PropertyEditors.Aliases.BlockList,
                new Dictionary<string, object> { ["blocks"] = new[] { block } });
        }

        private async Task<UnusedPropertyResponseModel?> FindListed(IPropertyType property)
        {
            await site.Analyze(UnusedPropertiesAnalysisService.AnalysisName);
            var filter = new UnusedPropertiesFilterModel { HasValues = null, HideCustomEditor = false };
            UnusedPropertiesPageResponseModel page = site.Get<IUnusedPropertiesService>().GetPage(filter, UnusedPropertiesOrderBy.Name, false, 0, int.MaxValue);

            return page.Items.SingleOrDefault(x => x.Id == property.Key);
        }

        private async Task<DeleteUnusedPropertyStatus> Delete(IPropertyType property)
        {
            List<DeleteUnusedPropertyResultModel> results = await site.Get<IUnusedPropertiesService>().Delete(new[] { property.Key }, UmbracoSite.UserKey);

            return results.Single().Status;
        }

        // The plugin knows the factory of Umbraco by its name, because that class is internal
        private class InMemoryModelFactory : IPublishedModelFactory
        {
            public IPublishedElement CreateModel(IPublishedElement element)
            {
                return element;
            }

            public System.Collections.IList? CreateModelList(string? alias)
            {
                return null;
            }

            public Type GetModelType(string? alias)
            {
                return typeof(IPublishedElement);
            }

            public Type MapModelType(Type type)
            {
                return type;
            }
        }
    }
}
