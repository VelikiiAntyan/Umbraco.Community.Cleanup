using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Community.Cleanup.CodeScan;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public interface IUnusedPropertiesSiteCheck
    {
        bool HasModels();

        bool IsDeliveryApiEnabled();
    }

    public class UnusedPropertiesSiteCheck : IUnusedPropertiesSiteCheck
    {
        private const string _inMemoryModelFactoryName = "InMemoryModelFactory";

        private readonly IPublishedModelFactory _publishedModelFactory;
        private readonly ICodeLiteralReader _codeLiteralReader;
        private readonly DeliveryApiSettings _deliveryApiSettings;

        public UnusedPropertiesSiteCheck(
            IPublishedModelFactory publishedModelFactory,
            ICodeLiteralReader codeLiteralReader,
            IOptions<DeliveryApiSettings> deliveryApiSettings)
        {
            _publishedModelFactory = publishedModelFactory;
            _codeLiteralReader = codeLiteralReader;
            _deliveryApiSettings = deliveryApiSettings.Value;
        }

        // The setting ModelsMode does not tell it: in production Umbraco requires "Nothing", also when the models are compiled into the site
        public bool HasModels()
        {
            string factoryName = _publishedModelFactory.GetType().Name;
            bool hasInMemoryModels = string.Equals(factoryName, _inMemoryModelFactoryName, StringComparison.Ordinal);

            return hasInMemoryModels || _codeLiteralReader.GetModelNames().Count > 0;
        }

        public bool IsDeliveryApiEnabled()
        {
            return _deliveryApiSettings.Enabled;
        }
    }
}
