using Umbraco.Community.Cleanup.UnusedMedia;
using Umbraco.Community.Cleanup.UnusedMedia.Models;

namespace Umbraco.Community.Cleanup.Tests.UnusedMedia
{
    public class MediaReferenceFinderTests
    {
        private const int _photo = 1;
        private const int _firstOfTwo = 2;
        private const int _secondOfTwo = 3;
        private const int _rootFile = 4;

        private readonly MediaReferenceFinder _finder = new(
            new List<MediaLookupRowModel>
            {
                new() { Id = _photo, UniqueId = new Guid("0a1b2c3d-1111-4222-8333-444455556666"), Path = "/media/k3x9ab2c/lake view.jpg" },
                new() { Id = _firstOfTwo, UniqueId = Guid.NewGuid(), Path = "/media/shared/first.pdf" },
                new() { Id = _secondOfTwo, UniqueId = Guid.NewGuid(), Path = "/media/shared/second.pdf" },
                new() { Id = _rootFile, UniqueId = Guid.NewGuid(), Path = "/media/logo.svg" }
            },
            "/media/");

        [Theory]
        [InlineData("[{\"key\":\"99999999-1111-4222-8333-444455556666\",\"mediaKey\":\"0a1b2c3d-1111-4222-8333-444455556666\"}]")]
        [InlineData("0A1B2C3D-1111-4222-8333-444455556666")]
        [InlineData("a-b-0a1b2c3d-1111-4222-8333-444455556666-c")]
        [InlineData("99999999-1111-4222-8333-444455556666,0a1b2c3d-1111-4222-8333-444455556666")]
        [InlineData("umb://media/0a1b2c3d111142228333444455556666")]
        [InlineData("umb://document/0a1b2c3d111142228333444455556666,umb://media/0a1b2c3d111142228333444455556666")]
        [InlineData("umb:\\/\\/media\\/0a1b2c3d111142228333444455556666")]
        [InlineData("umb%3A%2F%2Fmedia%2F0a1b2c3d111142228333444455556666")]
        [InlineData("/media/k3x9ab2c/lake view.jpg")]
        [InlineData("{\"src\":\"/media/k3x9ab2c/lake%20view.jpg\",\"crops\":[]}")]
        [InlineData("<img src=\"/media/k3x9ab2c/lake%20view.jpg?width=500&amp;height=300\" alt=\"\">")]
        [InlineData("<img srcset=\"/media/other/a.jpg 1x, https://www.example.com/MEDIA/K3X9AB2C/lake%20view.jpg 2x\">")]
        [InlineData("<div style=\"background:url(/media/k3x9ab2c/lake%20view.jpg)\">")]
        [InlineData("{\\\"src\\\":\\\"\\/media\\/k3x9ab2c\\/lake view.jpg\\\"}")]
        [InlineData("https://example.com/share?image=%2Fmedia%2Fk3x9ab2c%2Flake%2520view.jpg")]
        [InlineData("/media/k3x9ab2c/lake view_500x300.jpg")]
        [InlineData("/media/k3x9ab2c/")]
        public void Key_UDI_and_path_are_uses(string value)
        {
            Assert.Equal(new[] { _photo }, Find(value));
        }

        [Theory]
        [InlineData(null)]
        [InlineData("")]
        [InlineData("0a1b2c3d-1111-4222-8333-444455556667")]
        [InlineData("umb://document/0a1b2c3d111142228333444455556666")]
        [InlineData("/media/k3x9ab2d/lake view.jpg")]
        [InlineData("lake view.jpg")]
        [InlineData("/media/other.svg")]
        public void Other_texts_are_not_uses(string? value)
        {
            Assert.Empty(Find(value));
        }

        [Fact]
        public void In_a_folder_with_more_files_the_name_decides()
        {
            Assert.Equal(new[] { _secondOfTwo }, Find("/media/shared/SECOND.pdf"));
        }

        [Fact]
        public void An_unknown_name_is_a_use_of_every_file_of_the_folder()
        {
            Assert.Equal(new[] { _firstOfTwo, _secondOfTwo }, Find("/media/shared/first_thumb.jpg"));
        }

        [Fact]
        public void A_file_without_a_folder_is_found_by_its_name()
        {
            Assert.Equal(new[] { _rootFile }, Find("<img src='/media/logo.svg'>"));
        }

        private List<int> Find(string? value)
        {
            var ids = new HashSet<int>();
            _finder.FindIds(value, ids);

            return ids.Order().ToList();
        }
    }
}
