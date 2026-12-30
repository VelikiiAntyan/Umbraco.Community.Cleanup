using Umbraco.Community.Cleanup.UnpublishedPages;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;

namespace Umbraco.Community.Cleanup.Tests.UnpublishedPages
{
    public class PageReferenceFinderTests
    {
        private const int _page = 1;

        private readonly PageReferenceFinder _finder = new(new List<PageLookupRowModel>
        {
            new() { Id = _page, UniqueId = new Guid("0a1b2c3d-1111-4222-8333-444455556666"), Path = "-1,1" },
            new() { Id = 2, UniqueId = Guid.NewGuid(), Path = "-1,2" }
        });

        [Theory]
        [InlineData("umb://document/0a1b2c3d111142228333444455556666")]
        [InlineData("umb://media/99999999111142228333444455556666,umb://document/0A1B2C3D111142228333444455556666")]
        [InlineData("<a type=\"document\" href=\"/{localLink:0a1b2c3d-1111-4222-8333-444455556666}#prices\">Prices</a>")]
        [InlineData("<a href=\"/{localLink:umb://document/0a1b2c3d111142228333444455556666}\">Prices</a>")]
        [InlineData("[{\"name\":\"Prices\",\"udi\":\"umb:\\/\\/document\\/0a1b2c3d111142228333444455556666\"}]")]
        [InlineData("[{\"type\":\"document\",\"unique\":\"0a1b2c3d-1111-4222-8333-444455556666\"}]")]
        [InlineData("umb%3a%2f%2fdocument%2f0a1b2c3d111142228333444455556666")]
        public void Links_are_uses(string value)
        {
            Assert.Equal(new[] { _page }, Find(value));
        }

        [Theory]
        [InlineData(null)]
        [InlineData("umb://media/0a1b2c3d111142228333444455556666")]
        [InlineData("99999999-1111-4222-8333-444455556666")]
        [InlineData("1")]
        public void Other_texts_are_not_uses(string? value)
        {
            Assert.Empty(Find(value));
        }

        private HashSet<int> Find(string? value)
        {
            var ids = new HashSet<int>();
            _finder.FindIds(value, ids);

            return ids;
        }
    }
}
