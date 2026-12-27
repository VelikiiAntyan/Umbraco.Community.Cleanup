using System.Text.Json;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public class BlockValueCountModel
    {
        public HashSet<int> NodeIds { get; } = new();

        public DateTime? LastValueDate { get; set; }
    }

    public class BlockValueCounter
    {
        private const int _maxDepth = 32;
        private const string _trueFalseEditorAlias = Umbraco.Cms.Core.Constants.PropertyEditors.Aliases.Boolean;
        private const string _udiPrefix = "umb://";

        private static readonly HashSet<string> _blockItemFields = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "contentTypeKey",
            "contentTypeAlias",
            "udi",
            "key",
            "values"
        };

        private readonly PropertySchema _schema;

        public BlockValueCounter(PropertySchema schema)
        {
            _schema = schema;
        }

        public Dictionary<int, BlockValueCountModel> Counts { get; } = new();

        public int Blocks { get; private set; }

        public int Values { get; private set; }

        public int NestedValues { get; private set; }

        public int UnknownTypes { get; private set; }

        public void Add(int nodeId, DateTime versionDate, string? text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return;
            }

            JsonDocument document;
            try
            {
                document = JsonDocument.Parse(text);
            }
            catch (JsonException)
            {
                return;
            }

            using (document)
            {
                ReadValue(document.RootElement, nodeId, versionDate, 0);
            }
        }

        private void ReadValue(JsonElement value, int nodeId, DateTime versionDate, int depth)
        {
            if (depth > _maxDepth)
            {
                return;
            }

            if (value.ValueKind == JsonValueKind.String)
            {
                string? text = value.GetString();
                bool isJsonObject = text != null && text.TrimStart().StartsWith('{');
                if (isJsonObject == false)
                {
                    return;
                }

                try
                {
                    using JsonDocument document = JsonDocument.Parse(text!);
                    ReadValue(document.RootElement, nodeId, versionDate, depth + 1);
                }
                catch (JsonException)
                {
                }

                return;
            }

            if (value.ValueKind != JsonValueKind.Object)
            {
                return;
            }

            if (value.TryGetProperty("markup", out _))
            {
                bool hasBlocks = value.TryGetProperty("blocks", out JsonElement blocks) && blocks.ValueKind == JsonValueKind.Object;
                if (hasBlocks)
                {
                    ReadBlocks(blocks, nodeId, versionDate, depth);
                }

                return;
            }

            bool isBlockValue = value.TryGetProperty("contentData", out _) || value.TryGetProperty("layout", out _);
            if (isBlockValue)
            {
                ReadBlocks(value, nodeId, versionDate, depth);
            }
        }

        private void ReadBlocks(JsonElement blockValue, int nodeId, DateTime versionDate, int depth)
        {
            var contentKeys = new HashSet<Guid>();
            var settingsKeys = new HashSet<Guid>();

            bool hasLayout = blockValue.TryGetProperty("layout", out JsonElement layout) && layout.ValueKind == JsonValueKind.Object;
            if (hasLayout)
            {
                foreach (JsonProperty editorLayout in layout.EnumerateObject())
                {
                    ReadLayoutItems(editorLayout.Value, contentKeys, settingsKeys, 0);
                }
            }

            ReadBlockItems(blockValue, "contentData", contentKeys, nodeId, versionDate, depth);
            ReadBlockItems(blockValue, "settingsData", settingsKeys, nodeId, versionDate, depth);
        }

        private static void ReadLayoutItems(JsonElement items, HashSet<Guid> contentKeys, HashSet<Guid> settingsKeys, int depth)
        {
            if (items.ValueKind != JsonValueKind.Array || depth > _maxDepth)
            {
                return;
            }

            foreach (JsonElement item in items.EnumerateArray())
            {
                if (item.ValueKind != JsonValueKind.Object)
                {
                    continue;
                }

                Guid? contentKey = GetKey(item, "contentKey", "contentUdi");
                if (contentKey != null)
                {
                    contentKeys.Add(contentKey.Value);
                }

                Guid? settingsKey = GetKey(item, "settingsKey", "settingsUdi");
                if (settingsKey != null)
                {
                    settingsKeys.Add(settingsKey.Value);
                }

                bool hasAreas = item.TryGetProperty("areas", out JsonElement areas) && areas.ValueKind == JsonValueKind.Array;
                if (hasAreas == false)
                {
                    continue;
                }

                foreach (JsonElement area in areas.EnumerateArray())
                {
                    if (area.ValueKind != JsonValueKind.Object)
                    {
                        continue;
                    }

                    if (area.TryGetProperty("items", out JsonElement areaItems))
                    {
                        ReadLayoutItems(areaItems, contentKeys, settingsKeys, depth + 1);
                    }
                }
            }
        }

        private void ReadBlockItems(JsonElement blockValue, string listName, HashSet<Guid> referencedKeys, int nodeId, DateTime versionDate, int depth)
        {
            bool hasList = blockValue.TryGetProperty(listName, out JsonElement list) && list.ValueKind == JsonValueKind.Array;
            if (hasList == false)
            {
                return;
            }

            foreach (JsonElement item in list.EnumerateArray())
            {
                if (item.ValueKind != JsonValueKind.Object)
                {
                    continue;
                }

                Guid? key = GetKey(item, "key", "udi");
                bool isReferenced = key != null && referencedKeys.Contains(key.Value);
                if (isReferenced == false)
                {
                    continue;
                }

                Blocks++;

                int? typeId = GetContentTypeId(item);
                if (typeId == null)
                {
                    UnknownTypes++;
                    continue;
                }

                Dictionary<string, PropertyTypeRowModel> propertyTypes = _schema.GetCompositionPropertyTypes(typeId.Value);

                bool hasValues = item.TryGetProperty("values", out JsonElement values) && values.ValueKind == JsonValueKind.Array && values.GetArrayLength() > 0;
                if (hasValues)
                {
                    foreach (JsonElement blockProperty in values.EnumerateArray())
                    {
                        if (blockProperty.ValueKind != JsonValueKind.Object)
                        {
                            continue;
                        }

                        bool hasAlias = blockProperty.TryGetProperty("alias", out JsonElement alias) && alias.ValueKind == JsonValueKind.String;
                        if (hasAlias == false)
                        {
                            continue;
                        }

                        blockProperty.TryGetProperty("value", out JsonElement propertyValue);
                        CountValue(alias.GetString()!, propertyValue, propertyTypes, nodeId, versionDate, depth);
                    }
                }
                else
                {
                    foreach (JsonProperty rawProperty in item.EnumerateObject())
                    {
                        if (_blockItemFields.Contains(rawProperty.Name))
                        {
                            continue;
                        }

                        CountValue(rawProperty.Name, rawProperty.Value, propertyTypes, nodeId, versionDate, depth);
                    }
                }
            }
        }

        private void CountValue(string alias, JsonElement value, Dictionary<string, PropertyTypeRowModel> propertyTypes, int nodeId, DateTime versionDate, int depth)
        {
            Values++;

            PropertyTypeRowModel? propertyType = propertyTypes.GetValueOrDefault(alias);
            if (propertyType != null && HasValue(value, propertyType))
            {
                if (Counts.TryGetValue(propertyType.Id, out BlockValueCountModel? count) == false)
                {
                    count = new BlockValueCountModel();
                    Counts[propertyType.Id] = count;
                }

                count.NodeIds.Add(nodeId);
                if (count.LastValueDate == null || versionDate > count.LastValueDate.Value)
                {
                    count.LastValueDate = versionDate;
                }
            }

            bool isNestedValue = value.ValueKind == JsonValueKind.Object
                || (value.ValueKind == JsonValueKind.String && (value.GetString() ?? string.Empty).TrimStart().StartsWith('{'));

            if (isNestedValue)
            {
                NestedValues++;
                ReadValue(value, nodeId, versionDate, depth + 1);
            }
        }

        private bool HasValue(JsonElement value, PropertyTypeRowModel propertyType)
        {
            bool isTrueFalse = _schema.DataTypes.TryGetValue(propertyType.DataTypeId, out DataTypeRowModel? dataType)
                && string.Equals(dataType.EditorAlias, _trueFalseEditorAlias, StringComparison.OrdinalIgnoreCase);

            switch (value.ValueKind)
            {
                case JsonValueKind.Undefined:
                case JsonValueKind.Null:
                    return false;
                case JsonValueKind.False:
                    return isTrueFalse == false;
                case JsonValueKind.Number:
                    bool isZero = value.TryGetDecimal(out decimal number) && number == 0;
                    return (isZero && isTrueFalse) == false;
                case JsonValueKind.String:
                    string text = (value.GetString() ?? string.Empty).Trim();
                    bool isEmptyText = text.Length == 0 || text == "[]" || text == "{}";
                    bool isFalseText = isTrueFalse && (text == "0" || string.Equals(text, "false", StringComparison.OrdinalIgnoreCase));
                    return isEmptyText == false && isFalseText == false;
                case JsonValueKind.Array:
                    return value.GetArrayLength() > 0;
                case JsonValueKind.Object:
                    if (value.TryGetProperty("contentData", out JsonElement contentData))
                    {
                        return contentData.ValueKind == JsonValueKind.Array && contentData.GetArrayLength() > 0;
                    }

                    if (value.TryGetProperty("markup", out JsonElement markup))
                    {
                        return markup.ValueKind == JsonValueKind.String && string.IsNullOrWhiteSpace(markup.GetString()) == false;
                    }

                    return value.EnumerateObject().Any();
                default:
                    return true;
            }
        }

        private int? GetContentTypeId(JsonElement item)
        {
            if (item.TryGetProperty("contentTypeKey", out JsonElement typeKeyValue) == false || typeKeyValue.ValueKind != JsonValueKind.String)
            {
                return null;
            }

            if (Guid.TryParse(typeKeyValue.GetString(), out Guid typeKey) && _schema.ContentTypeIdsByKey.TryGetValue(typeKey, out int typeId))
            {
                return typeId;
            }

            return null;
        }

        private static Guid? GetKey(JsonElement item, string keyName, string udiName)
        {
            if (item.TryGetProperty(keyName, out JsonElement keyValue) && keyValue.ValueKind == JsonValueKind.String)
            {
                if (Guid.TryParse(keyValue.GetString(), out Guid key))
                {
                    return key;
                }
            }

            bool hasUdi = item.TryGetProperty(udiName, out JsonElement udiValue) && udiValue.ValueKind == JsonValueKind.String;
            if (hasUdi == false)
            {
                return null;
            }

            string udi = udiValue.GetString() ?? string.Empty;
            if (udi.StartsWith(_udiPrefix, StringComparison.OrdinalIgnoreCase) == false)
            {
                return null;
            }

            int lastSlash = udi.LastIndexOf('/');
            bool isUdiKey = Guid.TryParse(udi.Substring(lastSlash + 1), out Guid udiKey);
            if (isUdiKey == false)
            {
                return null;
            }

            return udiKey;
        }
    }
}
