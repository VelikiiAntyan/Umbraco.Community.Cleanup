using Microsoft.Extensions.Options;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Entities;
using Umbraco.Cms.Core.Services;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Community.Cleanup.UnpublishedPages;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;
using RelationTypes = Umbraco.Cms.Core.Constants.Conventions.RelationTypes;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.Tests.UnpublishedPages
{
    [Collection(nameof(UmbracoCollection))]
    public class UnpublishedPagesTests(UmbracoSite site)
    {
        private const string _text = "text";
        private const string _allCultures = "*";

        private readonly IContentService _contentService = site.Get<IContentService>();

        [Fact]
        public async Task An_unpublished_page_without_a_use_is_listed_and_moved()
        {
            IContent page = await AddPage();

            Assert.True(await IsListed(page));
            Assert.Equal(DeleteUnpublishedPageStatus.MovedToRecycleBin, await Delete(page));
            Assert.True(_contentService.GetById(page.Key)!.Trashed);
        }

        [Fact]
        public async Task A_published_page_is_not_listed()
        {
            IContent page = await AddPage();
            Publish(page);

            Assert.False(await IsListed(page));
            Assert.Equal(DeleteUnpublishedPageStatus.Published, await Delete(page));
        }

        [Theory]
        [InlineData("<a href=\"/{localLink:KEY}\">Prices</a>")]
        [InlineData("umb://document/UDI")]
        public async Task A_page_with_a_link_in_a_value_is_used(string link)
        {
            IContent page = await AddPage();
            await AddPage(text: link.Replace("KEY", page.Key.ToString()).Replace("UDI", page.Key.ToString("N")));

            Assert.False(await IsListed(page));
            Assert.Equal(DeleteUnpublishedPageStatus.InUse, await Delete(page));
        }

        [Fact]
        public async Task A_page_with_a_dependency_relation_is_used()
        {
            IContent page = await AddPage();
            Relate(await AddPage(), page, RelationTypes.RelatedDocumentAlias);

            Assert.False(await IsListed(page));
            Assert.Equal(DeleteUnpublishedPageStatus.InUse, await Delete(page));
        }

        [Fact]
        public async Task A_page_with_another_relation_is_listed()
        {
            IContent page = await AddPage();
            Relate(await AddPage(), page, RelationTypes.RelateDocumentOnCopyAlias);

            Assert.True(await IsListed(page));
        }

        [Fact]
        public async Task A_page_in_an_extra_source_is_used()
        {
            IContent pageInText = await AddPage();
            IContent pageById = await AddPage();
            site.AddLink("linkText", GetLink(pageInText));
            site.AddLink("pageId", pageById.Id);

            Assert.False(await IsListed(pageInText));
            Assert.False(await IsListed(pageById));
        }

        [Theory]
        [InlineData("<a href=\"/{localLink:KEY}\">Prices</a>")]
        [InlineData("umb://document/UDI")]
        public async Task A_page_with_a_link_in_a_text_of_a_dictionary_item_is_used(string link)
        {
            IContent parent = await AddPage();
            IContent page = await AddPage(parent);
            IDictionaryItem item = await site.AddDictionaryItem(link.Replace("KEY", page.Key.ToString()).Replace("UDI", page.Key.ToString("N")));

            Assert.False(await IsListed(page));
            Assert.False(await IsListed(parent));
            UnpublishedPageUsesItemResponseModel check = site.Get<IUnpublishedPagesService>()
                .GetUses(new List<Guid> { page.Key }, new HashSet<Guid> { page.Key }, CancellationToken.None).Items.Single();
            Assert.Equal((UnpublishedPageUseKind.DictionaryItem, item.ItemKey), check.Uses.Select(x => (x.Kind, x.Name)).Single());
            Assert.Equal(DeleteUnpublishedPageStatus.InUse, await Delete(page));
            Assert.Equal(DeleteUnpublishedPageStatus.HasUsedPagesBelow, await Delete(parent));

            Assert.True((await site.Get<IDictionaryItemService>().DeleteAsync(item.Key, UmbracoSite.UserKey)).Success);
            Assert.True(await IsListed(page));
        }

        [Fact]
        public async Task A_page_whose_name_is_in_a_text_of_a_dictionary_item_is_listed()
        {
            IContent page = await AddPage();
            await site.AddDictionaryItem($"See {page.Name}, number {page.Id}");

            Assert.True(await IsListed(page));
        }

        [Fact]
        public async Task Links_from_the_page_itself_and_from_pages_below_do_not_count()
        {
            IContent page = await AddPage();
            page.SetValue(_text, GetLink(page));
            _contentService.Save(page);
            await AddPage(page, GetLink(page));

            Assert.True(await IsListed(page));
        }

        [Fact]
        public async Task A_page_that_only_a_page_in_the_recycle_bin_uses_is_listed()
        {
            IContent page = await AddPage();
            IContent owner = await AddPage(text: GetLink(page));
            Relate(owner, page, RelationTypes.RelatedDocumentAlias);
            Assert.False(await IsListed(page));

            _contentService.MoveToRecycleBin(owner);

            Assert.True(await IsListed(page));
        }

        [Fact]
        public async Task A_page_that_Umbraco_would_refuse_to_move_is_not_listed()
        {
            IContent page = await AddPage();
            IContent owner = await AddPage();
            Relate(owner, page, RelationTypes.RelatedDocumentAlias);
            _contentService.MoveToRecycleBin(owner);

            ContentSettings settings = site.Get<IOptionsMonitor<ContentSettings>>().CurrentValue;
            settings.DisableDeleteWhenReferenced = true;
            try
            {
                Assert.False(await IsListed(page));
            }
            finally
            {
                settings.DisableDeleteWhenReferenced = false;
            }

            Assert.True(await IsListed(page));
        }

        [Fact]
        public async Task A_page_above_a_used_page_is_not_listed()
        {
            IContent parent = await AddPage();
            IContent page = await AddPage(parent);
            IContent child = await AddPage(page);
            await AddPage(text: GetLink(page));

            Assert.False(await IsListed(parent));
            Assert.True(await IsListed(child));
            Assert.Equal(DeleteUnpublishedPageStatus.HasUsedPagesBelow, await Delete(parent));
        }

        [Fact]
        public async Task A_page_with_a_published_page_below_is_never_moved()
        {
            IContent parent = await AddPage();
            Publish(parent);
            IContent child = await AddPage(parent);
            Publish(child);
            Assert.True(_contentService.Unpublish(parent).Success);
            Assert.True(_contentService.GetById(child.Key)!.Published);

            Assert.True(await IsListed(parent));
            Assert.Equal(DeleteUnpublishedPageStatus.HasPublishedPagesBelow, await Delete(parent));
        }

        [Fact]
        public async Task A_page_with_a_planned_publish_is_not_listed()
        {
            IContent parent = await AddPage();
            IContent page = await AddPage(parent);
            _contentService.PersistContentSchedule(page, ContentScheduleCollection.CreateWithEntry(DateTime.UtcNow.AddDays(3), null));

            Assert.False(await IsListed(page));
            Assert.False(await IsListed(parent));
            Assert.Equal(DeleteUnpublishedPageStatus.Scheduled, await Delete(page));
            Assert.Equal(DeleteUnpublishedPageStatus.HasScheduledPagesBelow, await Delete(parent));
        }

        [Fact]
        public async Task A_page_with_a_value_in_a_property_from_the_settings_is_not_listed()
        {
            ContentType type = await site.AddDocumentType(await site.NewProperty(UmbracoSite.KeepProperty, UmbracoConstants.DataTypes.Guids.CheckboxGuid));
            IContent parent = await AddPage();
            IContent keptPage = AddPage(type, parent);
            keptPage.SetValue(UmbracoSite.KeepProperty, 1);
            _contentService.Save(keptPage);
            IContent otherPage = AddPage(type);
            otherPage.SetValue(UmbracoSite.KeepProperty, 0);
            _contentService.Save(otherPage);

            Assert.False(await IsListed(keptPage));
            Assert.False(await IsListed(parent));
            Assert.True(await IsListed(otherPage));
            Assert.Equal(DeleteUnpublishedPageStatus.Kept, await Delete(keptPage));
            Assert.Equal(DeleteUnpublishedPageStatus.HasKeptPagesBelow, await Delete(parent));
        }

        [Fact]
        public async Task A_page_of_a_type_from_the_settings_is_not_listed()
        {
            ContentType type = site.NewDocumentType();
            type.Alias = UmbracoSite.SkippedType;
            await site.Save(type);
            IContent page = AddPage(type);

            Assert.False(await IsListed(page));
            Assert.Equal(DeleteUnpublishedPageStatus.Skipped, await Delete(page));
        }

        [Theory]
        [InlineData("value")]
        [InlineData("relation")]
        [InlineData("extra source")]
        public async Task A_use_that_is_newer_than_the_analysis_stops_the_removal(string place)
        {
            IContent page = await AddPage();
            Assert.True(await IsListed(page));

            switch (place)
            {
                case "value":
                    await AddPage(text: GetLink(page));
                    break;
                case "relation":
                    Relate(await AddPage(), page, RelationTypes.RelatedDocumentAlias);
                    break;
                case "extra source":
                    site.AddLink("pageId", page.Id);
                    break;
            }

            Assert.Equal(DeleteUnpublishedPageStatus.InUse, await Delete(page));
            Assert.False(_contentService.GetById(page.Key)!.Trashed);
        }

        private static string GetLink(IContent page)
        {
            return $"umb://document/{page.Key:N}";
        }

        private async Task<IContent> AddPage(IContent? parent = null, string? text = null)
        {
            ContentType type = await site.AddDocumentType(await site.NewProperty(_text));
            IContent page = AddPage(type, parent);
            if (text != null)
            {
                page.SetValue(_text, text);
                Assert.True(_contentService.Save(page).Success);
            }

            return page;
        }

        private IContent AddPage(ContentType type, IContent? parent = null)
        {
            IContent page = _contentService.Create(UmbracoSite.NewName("page"), parent?.Id ?? UmbracoConstants.System.Root, type.Alias);
            Assert.True(_contentService.Save(page).Success);

            return page;
        }

        private void Publish(IContent page)
        {
            Assert.True(_contentService.Publish(page, new[] { _allCultures }).Success);
        }

        private void Relate(IUmbracoEntity owner, IUmbracoEntity page, string relationType)
        {
            site.Get<IRelationService>().Relate(owner.Id, page.Id, relationType);
        }

        private async Task<bool> IsListed(IContent page)
        {
            await site.Analyze(PageLinkAnalysisService.AnalysisName);
            UnpublishedPagesPageResponseModel list = site.Get<IUnpublishedPagesService>()
                .GetPage(new UnpublishedPagesFilterModel(), UnpublishedPagesOrderBy.Name, false, 0, int.MaxValue);

            return list.Items.Any(x => x.Id == page.Key);
        }

        private async Task<DeleteUnpublishedPageStatus> Delete(IContent page)
        {
            List<DeleteUnpublishedPageResultModel> results = await site.Get<IUnpublishedPagesService>()
                .Delete(new List<Guid> { page.Key }, new HashSet<Guid> { page.Key }, UmbracoSite.UserKey, CancellationToken.None);

            return results.Single().Status;
        }
    }
}
