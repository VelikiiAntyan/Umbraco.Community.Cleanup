using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Services;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Community.Cleanup.UnusedDataTypes;
using Umbraco.Community.Cleanup.UnusedDataTypes.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.Tests.UnusedDataTypes
{
    [Collection(nameof(UmbracoCollection))]
    public class UnusedDataTypesTests(UmbracoSite site)
    {
        [Fact]
        public async Task A_data_type_without_a_use_is_listed_and_deleted()
        {
            IDataType dataType = await site.AddDataType();

            Assert.True(await IsListed(dataType.Key));
            Assert.Equal(DeleteUnusedDataTypeStatus.Deleted, await Delete(dataType.Key));
            Assert.Null(await site.Get<IDataTypeService>().GetAsync(dataType.Key));
            Assert.EndsWith($": {dataType.Name}", site.ActionLog.Entries.Last().Message);
        }

        [Fact]
        public async Task A_data_type_of_a_property_is_used()
        {
            IDataType dataType = await site.AddDataType();
            await site.AddDocumentType(await site.NewProperty("text", dataType.Key));

            Assert.False(await IsListed(dataType.Key));
            Assert.Equal(DeleteUnusedDataTypeStatus.InUse, await Delete(dataType.Key));
            Assert.DoesNotContain(dataType.Name!, site.ActionLog.Entries.Last().Message);
        }

        [Fact]
        public async Task A_data_type_that_shows_the_pages_below_as_a_collection_is_used()
        {
            IDataType dataType = await site.AddDataType(UmbracoConstants.PropertyEditors.Aliases.ListView);
            ContentType type = site.NewDocumentType();
            type.ListView = dataType.Key;
            await site.Save(type);

            Assert.False(await IsListed(dataType.Key));
            Assert.Equal(DeleteUnusedDataTypeStatus.InUse, await Delete(dataType.Key));
        }

        [Fact]
        public async Task Data_types_that_Umbraco_installs_are_never_listed_or_deleted()
        {
            var unusedDefault = new Guid(UmbracoConstants.DataTypes.Guids.DatePicker);
            foreach (IDataType dataType in await site.Get<IDataTypeService>().GetAllAsync())
            {
                bool isMadeByTest = dataType.Name!.StartsWith("item");
                if (isMadeByTest == false)
                {
                    Assert.False(await IsListed(dataType.Key), dataType.Name);
                }
            }

            Assert.Equal(DeleteUnusedDataTypeStatus.Protected, await Delete(unusedDefault));
            Assert.NotNull(await site.Get<IDataTypeService>().GetAsync(unusedDefault));
        }

        private async Task<bool> IsListed(Guid key)
        {
            UnusedDataTypesPageResponseModel page = await site.Get<IUnusedDataTypesService>()
                .GetPage(new UnusedDataTypesFilterModel(), UnusedDataTypesOrderBy.Name, false, 0, int.MaxValue);

            return page.Items.Any(x => x.Id == key);
        }

        private async Task<DeleteUnusedDataTypeStatus> Delete(Guid key)
        {
            List<DeleteUnusedDataTypeResultModel> results = await site.Get<IUnusedDataTypesService>().Delete(new[] { key }, UmbracoSite.UserKey);

            return results.Single().Status;
        }
    }
}
