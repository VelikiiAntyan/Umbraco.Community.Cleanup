using Umbraco.Community.Cleanup.Analysis.Models;

namespace Umbraco.Community.Cleanup.UnusedProperties.Models
{
    public class UnusedPropertiesAnalysisResponseModel : AnalysisStatusModel
    {
        public AnalysisHistoryStateResponseModel? History { get; set; }

        public bool HasModels { get; set; }

        public bool IsDeliveryApiEnabled { get; set; }

        public List<UnusedPropertyKind> ForbiddenKinds { get; set; } = new();
    }
}
