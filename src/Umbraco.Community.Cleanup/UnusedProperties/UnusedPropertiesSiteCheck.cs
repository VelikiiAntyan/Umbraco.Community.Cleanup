using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using ModelsModes = Umbraco.Cms.Core.Constants.ModelsBuilder.ModelsModes;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public interface IUnusedPropertiesSiteCheck
    {
        bool HasInMemoryModels();

        bool HasSourceCodeModels();

        bool IsDeliveryApiEnabled();
    }

    public class UnusedPropertiesSiteCheck : IUnusedPropertiesSiteCheck
    {
        private const string _inMemoryModelFactoryName = "InMemoryModelFactory";

        private readonly IPublishedModelFactory _publishedModelFactory;
        private readonly ModelsBuilderSettings _modelsBuilderSettings;
        private readonly DeliveryApiSettings _deliveryApiSettings;

        public UnusedPropertiesSiteCheck(
            IPublishedModelFactory publishedModelFactory,
            IOptions<ModelsBuilderSettings> modelsBuilderSettings,
            IOptions<DeliveryApiSettings> deliveryApiSettings)
        {
            _publishedModelFactory = publishedModelFactory;
            _modelsBuilderSettings = modelsBuilderSettings.Value;
            _deliveryApiSettings = deliveryApiSettings.Value;
        }

        public bool HasInMemoryModels()
        {
            string factoryName = _publishedModelFactory.GetType().Name;
            bool hasInMemoryModels = string.Equals(factoryName, _inMemoryModelFactoryName, StringComparison.Ordinal);

            return hasInMemoryModels;
        }

        public bool HasSourceCodeModels()
        {
            string modelsMode = _modelsBuilderSettings.ModelsMode;
            bool hasSourceCodeModels = string.Equals(modelsMode, ModelsModes.SourceCodeAuto, StringComparison.OrdinalIgnoreCase)
                || string.Equals(modelsMode, ModelsModes.SourceCodeManual, StringComparison.OrdinalIgnoreCase);

            return hasSourceCodeModels;
        }

        public bool IsDeliveryApiEnabled()
        {
            return _deliveryApiSettings.Enabled;
        }
    }
}
