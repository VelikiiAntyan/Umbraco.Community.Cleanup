using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public class UnusedPropertySkipRules
    {
        private readonly HashSet<string> _skipTabs;
        private readonly HashSet<string> _skipTypes;
        private readonly HashSet<string> _skipProperties;

        public UnusedPropertySkipRules(UnusedPropertiesConfiguration configuration)
        {
            _skipTabs = ToSet(configuration.SkipTabs);
            _skipTypes = ToSet(configuration.SkipTypes);
            _skipProperties = ToSet(configuration.SkipProperties);
        }

        public bool IsSkipped(PropertyTypeRowModel propertyType, ContentTypeRowModel contentType, PropertySchema schema)
        {
            if (_skipTypes.Contains(contentType.Alias))
            {
                return true;
            }

            bool isSkippedProperty = _skipProperties.Contains(propertyType.Alias)
                || _skipProperties.Contains(contentType.Alias + "." + propertyType.Alias);

            if (isSkippedProperty)
            {
                return true;
            }

            PropertyGroupRowModel? group = schema.GetGroup(propertyType);
            if (group == null)
            {
                return false;
            }

            if (IsSkippedGroup(group))
            {
                return true;
            }

            PropertyGroupRowModel? tab = schema.GetTab(group);
            bool isInSkippedTab = tab != null && IsSkippedGroup(tab);

            return isInSkippedTab;
        }

        private bool IsSkippedGroup(PropertyGroupRowModel group)
        {
            bool isSkipped = (group.Name != null && _skipTabs.Contains(group.Name.Trim()))
                || (group.Alias != null && _skipTabs.Contains(group.Alias));

            return isSkipped;
        }

        private static HashSet<string> ToSet(List<string> values)
        {
            var set = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (string value in values)
            {
                if (string.IsNullOrWhiteSpace(value) == false)
                {
                    set.Add(value.Trim());
                }
            }

            return set;
        }
    }
}
