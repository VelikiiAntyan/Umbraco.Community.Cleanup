using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Entities;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Core.Strings;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Community.Cleanup.UnusedMedia;
using Umbraco.Community.Cleanup.UnusedMedia.Models;
using MediaTypes = Umbraco.Cms.Core.Constants.Conventions.MediaTypes;
using RelationTypes = Umbraco.Cms.Core.Constants.Conventions.RelationTypes;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.Tests.UnusedMedia
{
    [Collection(nameof(UmbracoCollection))]
    public class UnusedMediaTests(UmbracoSite site)
    {
        private const string _text = "text";
        private const string _allCultures = "*";

        private readonly IContentService _contentService = site.Get<IContentService>();
        private readonly IMediaService _mediaService = site.Get<IMediaService>();

        [Fact]
        public async Task A_file_without_a_use_is_listed_and_moved()
        {
            IMedia media = AddMedia();

            Assert.False((await FindListed(media))!.UsedOnlyByTrashedItems);
            Assert.Equal(DeleteUnusedMediaStatus.MovedToRecycleBin, await Delete(media));
            Assert.True(_mediaService.GetById(media.Key)!.Trashed);
        }

        [Theory]
        [InlineData("key")]
        [InlineData("UDI")]
        [InlineData("path")]
        public async Task A_file_in_a_value_of_a_page_is_used(string form)
        {
            IMedia media = AddMedia();
            IContent page = await AddPage();
            await AssertUse(media, page, () => _contentService.Save(page), form);
        }

        [Fact]
        public async Task A_file_in_a_value_of_a_media_item_is_used()
        {
            var type = new MediaType(site.Get<IShortStringHelper>(), UmbracoConstants.System.Root) { Alias = UmbracoSite.NewName("type"), Name = "Made up" };
            UmbracoSite.AddProperties(type, await site.NewProperty(_text));
            Attempt<ContentTypeOperationStatus> attempt = await site.Get<IMediaTypeService>().CreateAsync(type, UmbracoSite.UserKey);
            Assert.True(attempt.Success, attempt.Result.ToString());

            IMedia media = AddMedia();
            IMedia owner = _mediaService.CreateMedia("Owner", UmbracoConstants.System.Root, type.Alias);
            _mediaService.Save(owner);
            await AssertUse(media, owner, () => _mediaService.Save(owner));
        }

        [Fact]
        public async Task A_file_in_a_value_of_a_member_is_used()
        {
            var type = new MemberType(site.Get<IShortStringHelper>(), UmbracoConstants.System.Root) { Alias = UmbracoSite.NewName("type"), Name = "Made up" };
            UmbracoSite.AddProperties(type, await site.NewProperty(_text));
            Attempt<ContentTypeOperationStatus> attempt = await site.Get<IMemberTypeService>().CreateAsync(type, UmbracoSite.UserKey);
            Assert.True(attempt.Success, attempt.Result.ToString());

            IMedia media = AddMedia();
            string name = UmbracoSite.NewName("member");
            IMember member = site.Get<IMemberService>().CreateMember(name, name + "@example.com", name, type);
            site.Get<IMemberService>().Save(member);
            await AssertUse(media, member, () => site.Get<IMemberService>().Save(member));
        }

        [Fact]
        public async Task A_file_in_a_document_blueprint_is_used()
        {
            IMedia media = AddMedia();
            IContent blueprint = await NewPage();
            _contentService.SaveBlueprint(blueprint, null);
            await AssertUse(media, blueprint, () => _contentService.SaveBlueprint(blueprint, null));
        }

        [Fact]
        public async Task A_file_that_only_the_published_version_has_is_used()
        {
            IMedia media = AddMedia();
            IContent page = await AddPage(GetReference(media));
            Assert.True(_contentService.Publish(page, new[] { _allCultures }).Success);
            page.SetValue(_text, "no file");
            _contentService.Save(page);

            Assert.Null(await FindListed(media));
        }

        [Fact]
        public async Task A_file_that_only_an_old_version_has_is_listed()
        {
            IMedia media = AddMedia();
            IContent page = await AddPage(GetReference(media));
            Assert.True(_contentService.Publish(page, new[] { _allCultures }).Success);
            page.SetValue(_text, "no file");
            _contentService.Save(page);
            Assert.True(_contentService.Publish(page, new[] { _allCultures }).Success);

            Assert.NotNull(await FindListed(media));
        }

        [Fact]
        public async Task A_file_with_a_dependency_relation_is_used()
        {
            IMedia media = AddMedia();
            Relate(await AddPage(), media, RelationTypes.RelatedMediaAlias);

            Assert.Null(await FindListed(media));
        }

        [Fact]
        public async Task A_file_with_another_relation_is_listed()
        {
            IMedia media = AddMedia();
            Relate(await AddPage(), media, RelationTypes.RelateDocumentOnCopyAlias);

            Assert.NotNull(await FindListed(media));
        }

        [Fact]
        public async Task A_file_in_an_extra_source_is_used()
        {
            IMedia mediaInText = AddMedia();
            IMedia mediaById = AddMedia();
            site.AddLink("linkText", $"<img src=\"{GetReference(mediaInText, "path")}\">");
            site.AddLink("mediaId", mediaById.Id);

            Assert.Null(await FindListed(mediaInText));
            Assert.Null(await FindListed(mediaById));
        }

        // The text is newer than the analysis at first, so the removal has to find it itself. Then an analysis finds it
        [Theory]
        [InlineData("key")]
        [InlineData("UDI")]
        [InlineData("path")]
        public async Task A_file_in_a_text_of_a_dictionary_item_is_used(string form)
        {
            IMedia media = AddMedia();
            Assert.NotNull(await FindListed(media));

            IDictionaryItem item = await site.AddDictionaryItem($"<img src=\"{GetReference(media, form)}\">");

            MediaUsesItemResponseModel check = Check(media);
            Assert.Equal(MediaUsesStatus.InUse, check.Status);
            Assert.Equal((MediaUseKind.DictionaryItem, item.ItemKey), check.Uses.Select(x => (x.Kind, x.Name)).Single());
            Assert.Equal(DeleteUnusedMediaStatus.InUse, await Delete(media));
            Assert.Null(await FindListed(media));

            Assert.True((await site.Get<IDictionaryItemService>().DeleteAsync(item.Key, UmbracoSite.UserKey)).Success);
            Assert.NotNull(await FindListed(media));
        }

        [Fact]
        public async Task A_file_whose_name_alone_is_in_a_text_of_a_dictionary_item_is_listed()
        {
            IMedia media = AddMedia();
            await site.AddDictionaryItem(Path.GetFileName(GetReference(media, "path")));

            Assert.NotNull(await FindListed(media));
        }

        // The setting is newer than the analysis at first, so the removal has to find it itself. Then an analysis finds it
        [Theory]
        [InlineData("start node of a user", MediaUseKind.User)]
        [InlineData("start node of a user group", MediaUseKind.UserGroup)]
        [InlineData("start node of a picker", MediaUseKind.DataType)]
        [InlineData("picture of a block", MediaUseKind.DataType)]
        [InlineData("description of a type", MediaUseKind.ContentType)]
        [InlineData("description of a property", MediaUseKind.ContentType)]
        public async Task A_file_that_a_setting_of_Umbraco_names_is_used(string place, MediaUseKind kind)
        {
            IMedia media = AddMedia();
            Assert.NotNull(await FindListed(media));

            string? name = null;
            string picture = $"![Example]({GetReference(media, "path")})";
            switch (place)
            {
                case "start node of a user":
                    name = site.AddUser(startMediaIds: new[] { media.Id }).Name;
                    break;
                case "start node of a user group":
                    name = (await site.AddUserGroup(startMediaId: media.Id)).Name;
                    break;
                case "start node of a picker":
                    name = (await site.AddDataType(UmbracoConstants.PropertyEditors.Aliases.MediaPicker3, new Dictionary<string, object> { ["startNodeId"] = media.Key })).Name;
                    break;
                case "picture of a block":
                    var block = new Dictionary<string, object> { ["contentElementTypeKey"] = Guid.NewGuid(), ["thumbnail"] = "/wwwroot" + GetReference(media, "path") };
                    name = (await site.AddDataType(UmbracoConstants.PropertyEditors.Aliases.BlockList, new Dictionary<string, object> { ["blocks"] = new[] { block } })).Name;
                    break;
                case "description of a type":
                    ContentType type = site.NewDocumentType();
                    type.Description = picture;
                    await site.Save(type);
                    name = type.Name;
                    break;
                case "description of a property":
                    IPropertyType property = await site.NewProperty(_text);
                    property.Description = picture;
                    name = (await site.AddDocumentType(property)).Name;
                    break;
            }

            MediaUsesItemResponseModel check = Check(media);
            Assert.Equal(MediaUsesStatus.InUse, check.Status);
            Assert.Equal((kind, name), check.Uses.Select(x => (x.Kind, x.Name)).Single());
            Assert.Equal(DeleteUnusedMediaStatus.InUse, await Delete(media));
            Assert.Null(await FindListed(media));
        }

        [Fact]
        public async Task A_file_whose_name_or_number_is_in_the_settings_of_a_data_type_is_listed()
        {
            IMedia media = AddMedia();
            await site.AddDataType(settings: new Dictionary<string, object> { ["placeholder"] = $"{Path.GetFileName(GetReference(media, "path"))} {media.Id}" });

            Assert.NotNull(await FindListed(media));
        }

        [Fact]
        public async Task A_file_that_only_uses_itself_is_listed_and_moved()
        {
            IMedia media = AddMedia();
            Relate(media, media, RelationTypes.RelatedMediaAlias);

            Assert.False((await FindListed(media))!.UsedOnlyByTrashedItems);
            Assert.Empty(Check(media).Uses);
            Assert.Equal(DeleteUnusedMediaStatus.MovedToRecycleBin, await Delete(media));
        }

        [Theory]
        [InlineData(UmbracoSite.MediaInCode)]
        [InlineData(UmbracoSite.MediaInSetting)]
        public async Task A_file_that_only_the_code_or_a_setting_names_is_used(string path)
        {
            Assert.Null(await FindListed(AddMedia(path: path)));
        }

        // The file of the site is newer than the analysis at first, so the removal has to find it itself. Then an analysis finds it
        [Theory]
        [InlineData("view")]
        [InlineData("CSS")]
        public async Task A_file_that_only_a_file_of_the_site_names_is_used(string place)
        {
            IMedia media = AddMedia();
            Assert.NotNull(await FindListed(media));

            string source;
            if (place == "view")
            {
                source = site.AddView($"<a href=\"{GetReference(media, "path")}\">Prices</a>");
            }
            else
            {
                source = $"wwwroot/css/{UmbracoSite.NewName()}.css";
                site.AddWebFile(source.Substring("wwwroot/".Length), $".hero {{ background: url({GetReference(media, "path")}) }}");
            }

            MediaUsesItemResponseModel check = Check(media);
            Assert.Equal(MediaUsesStatus.InUse, check.Status);
            Assert.Equal((MediaUseKind.File, source), check.Uses.Select(x => (x.Kind, x.Name)).Single());
            Assert.Equal(DeleteUnusedMediaStatus.InUse, await Delete(media));
            Assert.False(_mediaService.GetById(media.Key)!.Trashed);
            Assert.Null(await FindListed(media));
        }

        [Fact]
        public async Task A_file_that_only_a_file_in_the_media_folder_names_is_listed()
        {
            IMedia media = AddMedia();
            site.AddWebFile($"media/{UmbracoSite.NewName()}/page.html", $"<img src=\"{GetReference(media, "path")}\">");

            Assert.NotNull(await FindListed(media));
        }

        [Fact]
        public async Task A_file_used_only_by_an_item_in_the_recycle_bin_is_listed_with_a_mark()
        {
            IMedia mediaInValue = AddMedia();
            IMedia mediaInRelation = AddMedia();
            IContent page = await AddPage(GetReference(mediaInValue));
            Relate(page, mediaInRelation, RelationTypes.RelatedMediaAlias);
            _contentService.MoveToRecycleBin(page);

            Assert.True((await FindListed(mediaInValue))!.UsedOnlyByTrashedItems);
            Assert.True((await FindListed(mediaInRelation))!.UsedOnlyByTrashedItems);
        }

        [Fact]
        public async Task Folders_files_with_items_below_and_trashed_files_are_not_listed()
        {
            IMedia folder = _mediaService.CreateMedia("Folder", UmbracoConstants.System.Root, MediaTypes.Folder);
            _mediaService.Save(folder);
            IMedia parent = AddMedia();
            IMedia child = AddMedia(parent.Id);
            IMedia trashed = AddMedia();
            _mediaService.MoveToRecycleBin(trashed);

            Assert.Null(await FindListed(folder));
            Assert.Null(await FindListed(parent));
            Assert.NotNull(await FindListed(child));
            Assert.Null(await FindListed(trashed));
        }

        [Theory]
        [InlineData("relation")]
        [InlineData("extra source")]
        public async Task A_use_that_is_newer_than_the_analysis_stops_the_removal(string place)
        {
            IMedia media = AddMedia();
            Assert.NotNull(await FindListed(media));

            switch (place)
            {
                case "relation":
                    Relate(await AddPage(), media, RelationTypes.RelatedMediaAlias);
                    break;
                case "extra source":
                    site.AddLink("mediaId", media.Id);
                    break;
            }

            Assert.Equal(DeleteUnusedMediaStatus.InUse, await Delete(media));
            Assert.False(_mediaService.GetById(media.Key)!.Trashed);
        }

        // The value is newer than the analysis at first, so the removal has to find it itself. Then an analysis finds it
        private async Task AssertUse(IMedia media, IContentBase owner, Action save, string form = "key")
        {
            site.Execute("UPDATE umbracoContentVersion SET versionDate = @0 WHERE nodeId = @1", new DateTime(2020, 1, 1), owner.Id);
            Assert.NotNull(await FindListed(media));

            owner.SetValue(_text, GetReference(media, form));
            save();

            Assert.Equal(DeleteUnusedMediaStatus.InUse, await Delete(media));
            Assert.False(_mediaService.GetById(media.Key)!.Trashed);
            Assert.Null(await FindListed(media));
        }

        private static string GetReference(IMedia media, string form = "key")
        {
            string reference = form switch
            {
                "UDI" => $"umb://media/{media.Key:N}",
                "path" => media.GetValue<string>(UmbracoConstants.Conventions.Media.File)!,
                _ => $"[{{\"mediaKey\":\"{media.Key}\"}}]"
            };

            return reference;
        }

        private IMedia AddMedia(int parentId = UmbracoConstants.System.Root, string? path = null)
        {
            string name = UmbracoSite.NewName("file");
            IMedia media = _mediaService.CreateMedia(name, parentId, MediaTypes.File);
            media.SetValue(UmbracoConstants.Conventions.Media.File, path ?? $"/media/{name.Substring(4, 8)}/{name}.pdf");
            Assert.True(_mediaService.Save(media).Success);

            return media;
        }

        private async Task<IContent> NewPage(string? text = null)
        {
            ContentType type = await site.AddDocumentType(await site.NewProperty(_text));
            IContent page = _contentService.Create(UmbracoSite.NewName("page"), UmbracoConstants.System.Root, type.Alias);
            page.SetValue(_text, text);

            return page;
        }

        private async Task<IContent> AddPage(string? text = null)
        {
            IContent page = await NewPage(text);
            Assert.True(_contentService.Save(page).Success);

            return page;
        }

        private void Relate(IUmbracoEntity owner, IUmbracoEntity media, string relationType)
        {
            site.Get<IRelationService>().Relate(owner.Id, media.Id, relationType);
        }

        private async Task<UnusedMediaItemResponseModel?> FindListed(IMedia media)
        {
            await site.Analyze(MediaUsageAnalysisService.AnalysisName);
            UnusedMediaPageResponseModel page = site.Get<IUnusedMediaService>()
                .GetPage(new UnusedMediaFilterModel(), UnusedMediaOrderBy.Name, false, 0, 10000);

            return page.Items.SingleOrDefault(x => x.Id == media.Key);
        }

        private MediaUsesItemResponseModel Check(IMedia media)
        {
            MediaUsesResponseModel uses = site.Get<IUnusedMediaService>()
                .GetUses(new List<Guid> { media.Key }, new HashSet<Guid> { media.Key }, CancellationToken.None);

            return uses.Items.Single();
        }

        private async Task<DeleteUnusedMediaStatus> Delete(IMedia media)
        {
            List<DeleteUnusedMediaResultModel> results = await site.Get<IUnusedMediaService>()
                .Delete(new List<Guid> { media.Key }, new HashSet<Guid> { media.Key }, UmbracoSite.UserKey, CancellationToken.None);

            return results.Single().Status;
        }
    }
}
