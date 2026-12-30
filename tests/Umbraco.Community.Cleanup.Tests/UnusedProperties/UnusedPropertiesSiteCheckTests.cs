using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.Tests.Site;

namespace Umbraco.Community.Cleanup.Tests.UnusedProperties
{
    public sealed class UnusedPropertiesSiteCheckTests : IDisposable
    {
        private readonly SiteFolder _site = new();

        public void Dispose()
        {
            _site.Dispose();
        }

        [Fact]
        public void Models_in_memory_are_recognised()
        {
            Assert.True(HasModels(hasInMemoryModels: true));
        }

        [Fact]
        public void Models_in_a_DLL_are_recognised_without_a_setting()
        {
            _site.AddAssembly("Shop", SiteModels.Generate());

            Assert.True(HasModels());
        }

        [Fact]
        public void A_model_that_a_developer_wrote_is_not_a_generated_one()
        {
            _site.AddAssembly("Shop", """
                using Umbraco.Cms.Core.Models.PublishedContent;

                [PublishedModel("home")]
                public class Home : PublishedContentModel
                {
                    public Home(IPublishedContent content, IPublishedValueFallback fallback) : base(content, fallback) { }

                    [Umbraco.Cms.Infrastructure.ModelsBuilder.ImplementPropertyType("heroTitle")]
                    public string HeroTitle => null;
                }
                """);

            Assert.False(HasModels());
        }

        private static bool HasModels(bool hasInMemoryModels = false)
        {
            var codeLiteralReader = new CodeLiteralReader(Options.Create(new CodeScanConfiguration()), NullLogger<CodeLiteralReader>.Instance);

            return SiteModels.CreateSiteCheck(codeLiteralReader, hasInMemoryModels).HasModels();
        }
    }
}
