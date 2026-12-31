using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Community.Cleanup.UnusedDictionaryItems;
using Umbraco.Community.Cleanup.UnusedDictionaryItems.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.Tests.UnusedDictionaryItems
{
    [Collection(nameof(UmbracoCollection))]
    public class UnusedDictionaryItemsTests(UmbracoSite site)
    {
        [Theory]
        [InlineData("site.incode", true)]
        [InlineData("Errors.NotFound", true)]
        [InlineData("Errors.Form.Empty", true)]
        [InlineData("SearchTitle", true)]
        [InlineData("Site.InCode.Old", false)]
        [InlineData("Ab.Title", false)]
        [InlineData("OtherSearchTitle", false)]
        public async Task A_key_in_code_is_used(string key, bool isUsed)
        {
            IDictionaryItem item = await AddItem(key);

            Assert.Equal(isUsed == false, await IsListed(item));
        }

        [Theory]
        [InlineData("@Umbraco.GetDictionaryValue(\"KEY\")", true)]
        [InlineData("@Umbraco.GetDictionaryValue(\"KEY-\" + name)", false)]
        [InlineData("@* @Umbraco.GetDictionaryValue(\"KEY\") *@", false)]
        public async Task A_key_in_a_view_is_used(string view, bool isUsed)
        {
            IDictionaryItem item = await AddItem();
            site.AddView(view.Replace("KEY", item.ItemKey));

            Assert.Equal(isUsed == false, await IsListed(item));
        }

        [Theory]
        [InlineData("KEY-")]
        [InlineData("KEY.")]
        [InlineData("KEY_")]
        public async Task A_text_in_a_view_with_the_start_of_the_key_is_a_use(string start)
        {
            string key = start.Replace("KEY", UmbracoSite.NewName());
            IDictionaryItem item = await AddItem(key + "title");
            site.AddView($"@{{ var start = \"{key}\"; }}");

            Assert.False(await IsListed(item));
        }

        [Theory]
        [InlineData("#Label_KEY")]
        [InlineData("#Label.KEY")]
        [InlineData("{#label_KEY}")]
        [InlineData("See { umbLocalize: Label.KEY } here")]
        public async Task A_label_of_the_backoffice_is_a_use(string label)
        {
            IDictionaryItem item = await AddItem("Label." + UmbracoSite.NewName());
            IPropertyType property = await site.NewProperty("text");
            property.Name = label.Replace("Label.KEY", item.ItemKey).Replace("abel_KEY", item.ItemKey.Substring(1).Replace('.', '_'));
            await site.AddDocumentType(property);

            Assert.False(await IsListed(item));
        }

        [Theory]
        [InlineData("property description")]
        [InlineData("property mandatory message")]
        [InlineData("property validation message")]
        [InlineData("group name")]
        [InlineData("type name")]
        [InlineData("type description")]
        [InlineData("data type settings")]
        [InlineData("data type name")]
        [InlineData("folder of types")]
        public async Task Every_place_with_labels_is_read(string place)
        {
            IDictionaryItem item = await AddItem();
            string label = "#" + item.ItemKey;

            IPropertyType property = await site.NewProperty("text");
            ContentType type = site.NewDocumentType(property);
            switch (place)
            {
                case "property description":
                    property.Description = label;
                    break;
                case "property mandatory message":
                    property.Mandatory = true;
                    property.MandatoryMessage = label;
                    break;
                case "property validation message":
                    property.ValidationRegExp = "[0-9]+";
                    property.ValidationRegExpMessage = label;
                    break;
                case "group name":
                    type.PropertyGroups.Single().Name = label;
                    break;
                case "type name":
                    type.Name = label;
                    break;
                case "type description":
                    type.Description = label;
                    break;
                case "data type settings":
                    await site.AddDataType(settings: new Dictionary<string, object> { ["placeholder"] = label });
                    break;
                case "data type name":
                    IDataType dataType = await site.AddDataType();
                    dataType.Name += " " + label;
                    Assert.True((await site.Get<IDataTypeService>().UpdateAsync(dataType, UmbracoSite.UserKey)).Success);
                    break;
                case "folder of types":
                    Assert.True((await site.Get<IContentTypeContainerService>().CreateAsync(null, label, null, UmbracoSite.UserKey)).Success);
                    break;
            }

            await site.Save(type);

            Assert.False(await IsListed(item));
        }

        [Fact]
        public async Task The_name_of_a_page_is_not_a_label()
        {
            IDictionaryItem item = await AddItem();
            ContentType type = await site.AddDocumentType();
            IContent page = site.Get<IContentService>().Create("#" + item.ItemKey, UmbracoConstants.System.Root, type.Alias);
            Assert.True(site.Get<IContentService>().Save(page).Success);

            Assert.True(await IsListed(item));
        }

        [Fact]
        public async Task An_item_is_listed_only_when_nothing_below_it_is_used()
        {
            IDictionaryItem parent = await AddItem();
            IDictionaryItem child = await AddItem(parentKey: parent.Key);
            IDictionaryItem grandchild = await AddItem(parentKey: child.Key);
            IDictionaryItem unusedChild = await AddItem(parentKey: parent.Key);
            Assert.True(await IsListed(parent));

            site.AddView($"@Umbraco.GetDictionaryValue(\"{grandchild.ItemKey}\")");

            Assert.False(await IsListed(parent));
            Assert.False(await IsListed(child));
            Assert.True(await IsListed(unusedChild));
        }

        [Fact]
        public async Task Delete_checks_again_and_refuses_a_used_item()
        {
            IDictionaryItem used = await AddItem();
            IDictionaryItem parentOfUsed = await AddItem();
            IDictionaryItem usedChild = await AddItem(parentKey: parentOfUsed.Key);
            IDictionaryItem unused = await AddItem();
            site.AddView($"@Umbraco.GetDictionaryValue(\"{used.ItemKey}\") @Umbraco.GetDictionaryValue(\"{usedChild.ItemKey}\")");

            List<DeleteUnusedDictionaryItemResultModel> results = await site.Get<IUnusedDictionaryItemsService>()
                .Delete(new[] { used.Key, parentOfUsed.Key, unused.Key }, UmbracoSite.UserKey);

            Assert.Equal(
                new[] { DeleteUnusedDictionaryItemStatus.InUse, DeleteUnusedDictionaryItemStatus.InUse, DeleteUnusedDictionaryItemStatus.Deleted },
                results.Select(x => x.Status));
            Assert.NotNull(await site.Get<IDictionaryItemService>().GetAsync(used.Key));
            Assert.NotNull(await site.Get<IDictionaryItemService>().GetAsync(usedChild.Key));
            Assert.Null(await site.Get<IDictionaryItemService>().GetAsync(unused.Key));
        }

        [Fact]
        public async Task The_log_names_the_deleted_items_and_the_items_below_them()
        {
            IDictionaryItem parent = await AddItem();
            IDictionaryItem child = await AddItem(parentKey: parent.Key);
            IDictionaryItem used = await AddItem("Errors." + UmbracoSite.NewName());

            await site.Get<IUnusedDictionaryItemsService>().Delete(new[] { parent.Key, used.Key }, UmbracoSite.UserKey);

            string message = site.ActionLog.Entries.Last().Message;
            Assert.EndsWith($": {parent.ItemKey}, {child.ItemKey}", message);
            Assert.DoesNotContain(used.ItemKey, message);
        }

        private async Task<IDictionaryItem> AddItem(string? key = null, Guid? parentKey = null)
        {
            Attempt<IDictionaryItem, DictionaryItemOperationStatus> attempt = await site.Get<IDictionaryItemService>()
                .CreateAsync(new DictionaryItem(parentKey, key ?? UmbracoSite.NewName()), UmbracoSite.UserKey);
            Assert.True(attempt.Success, attempt.Status.ToString());

            return attempt.Result;
        }

        private async Task<bool> IsListed(IDictionaryItem item)
        {
            UnusedDictionaryItemsPageResponseModel? page = await site.Get<IUnusedDictionaryItemsService>()
                .GetPage(new UnusedDictionaryItemsFilterModel(), UnusedDictionaryItemsOrderBy.Key, null, false, 0, int.MaxValue);

            return page!.Items.Any(x => x.Id == item.Key);
        }
    }
}
