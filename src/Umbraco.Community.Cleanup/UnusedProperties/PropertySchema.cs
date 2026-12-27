using NPoco;
using Umbraco.Cms.Infrastructure.Persistence;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.UnusedProperties.Models;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

namespace Umbraco.Community.Cleanup.UnusedProperties
{
    public class PropertySchema
    {
        private const int _tabGroupType = 1;
        private const char _groupAliasSeparator = '/';

        private readonly Dictionary<int, List<PropertyTypeRowModel>> _propertyTypesByTypeId = new();
        private readonly Dictionary<int, List<int>> _compositionsByTypeId = new();
        private readonly Dictionary<int, HashSet<int>> _compositionClosures = new();
        private readonly Dictionary<int, Dictionary<string, PropertyTypeRowModel>> _compositionPropertyTypes = new();

        public PropertySchema(
            List<PropertyTypeRowModel> propertyTypes,
            List<ContentTypeRowModel> contentTypes,
            List<PropertyGroupRowModel> groups,
            List<DataTypeRowModel> dataTypes,
            List<CompositionRowModel> compositions,
            List<int> memberCanEditPropertyTypeIds)
        {
            PropertyTypes = propertyTypes;
            MemberCanEditPropertyTypeIds = new HashSet<int>(memberCanEditPropertyTypeIds);
            ContentTypes = contentTypes.ToDictionary(x => x.Id);
            ContentTypeIdsByKey = contentTypes.ToDictionary(x => x.Key, x => x.Id);
            Groups = groups.ToDictionary(x => x.Id);
            DataTypes = dataTypes.ToDictionary(x => x.Id);

            foreach (CompositionRowModel composition in compositions)
            {
                if (_compositionsByTypeId.TryGetValue(composition.ChildContentTypeId, out List<int>? parentIds) == false)
                {
                    parentIds = new List<int>();
                    _compositionsByTypeId[composition.ChildContentTypeId] = parentIds;
                }

                parentIds.Add(composition.ParentContentTypeId);
            }

            foreach (PropertyTypeRowModel propertyType in propertyTypes)
            {
                if (_propertyTypesByTypeId.TryGetValue(propertyType.ContentTypeId, out List<PropertyTypeRowModel>? typeProperties) == false)
                {
                    typeProperties = new List<PropertyTypeRowModel>();
                    _propertyTypesByTypeId[propertyType.ContentTypeId] = typeProperties;
                }

                typeProperties.Add(propertyType);
            }
        }

        public List<PropertyTypeRowModel> PropertyTypes { get; }

        public Dictionary<int, ContentTypeRowModel> ContentTypes { get; }

        public Dictionary<Guid, int> ContentTypeIdsByKey { get; }

        public Dictionary<int, PropertyGroupRowModel> Groups { get; }

        public Dictionary<int, DataTypeRowModel> DataTypes { get; }

        public HashSet<int> MemberCanEditPropertyTypeIds { get; }

        public static PropertySchema Read(IScope scope)
        {
            string key = scope.SqlContext.SqlSyntax.GetQuotedColumnName("Key");

            Sql<ISqlContext> propertyTypeSql = scope.SqlContext.Sql()
                .Select($"pt.id AS Id, pt.UniqueID AS {key}, pt.Alias AS Alias, pt.Name AS Name, pt.contentTypeId AS ContentTypeId, pt.dataTypeId AS DataTypeId, pt.propertyTypeGroupId AS PropertyTypeGroupId")
                .From("cmsPropertyType pt");

            Sql<ISqlContext> contentTypeSql = scope.SqlContext.Sql()
                .Select($"ct.nodeId AS Id, n.uniqueId AS {key}, ct.alias AS Alias, n.text AS Name, ct.icon AS Icon, ct.isElement AS IsElement, n.nodeObjectType AS NodeObjectType")
                .From("cmsContentType ct")
                .InnerJoin("umbracoNode n").On("n.id = ct.nodeId");

            Sql<ISqlContext> groupSql = scope.SqlContext.Sql()
                .Select("g.id AS Id, g.contenttypeNodeId AS ContentTypeId, g.alias AS Alias, g.text AS Name, g.type AS Type")
                .From("cmsPropertyTypeGroup g");

            Sql<ISqlContext> dataTypeSql = scope.SqlContext.Sql()
                .Select("dt.nodeId AS Id, n.text AS Name, dt.propertyEditorAlias AS EditorAlias, dt.propertyEditorUiAlias AS EditorUiAlias, dt.config AS Config")
                .From("umbracoDataType dt")
                .InnerJoin("umbracoNode n").On("n.id = dt.nodeId");

            Sql<ISqlContext> compositionSql = scope.SqlContext.Sql()
                .Select("c.parentContentTypeId AS ParentContentTypeId, c.childContentTypeId AS ChildContentTypeId")
                .From("cmsContentType2ContentType c");

            Sql<ISqlContext> memberCanEditSql = scope.SqlContext.Sql()
                .Select("mt.propertytypeId")
                .From("cmsMemberType mt")
                .Where("mt.memberCanEdit = 1");

            List<PropertyTypeRowModel> propertyTypes = scope.Database.Fetch<PropertyTypeRowModel>(propertyTypeSql);
            List<ContentTypeRowModel> contentTypes = scope.Database.Fetch<ContentTypeRowModel>(contentTypeSql);
            List<PropertyGroupRowModel> groups = scope.Database.Fetch<PropertyGroupRowModel>(groupSql);
            List<DataTypeRowModel> dataTypes = scope.Database.Fetch<DataTypeRowModel>(dataTypeSql);
            List<CompositionRowModel> compositions = scope.Database.Fetch<CompositionRowModel>(compositionSql);
            List<int> memberCanEditPropertyTypeIds = scope.Database.Fetch<int>(memberCanEditSql);

            var schema = new PropertySchema(propertyTypes, contentTypes, groups, dataTypes, compositions, memberCanEditPropertyTypeIds);

            return schema;
        }

        public UnusedPropertyKind? GetKind(ContentTypeRowModel contentType)
        {
            if (contentType.NodeObjectType == UmbracoConstants.ObjectTypes.DocumentType)
            {
                return contentType.IsElement ? UnusedPropertyKind.Element : UnusedPropertyKind.Document;
            }

            if (contentType.NodeObjectType == UmbracoConstants.ObjectTypes.MediaType)
            {
                return UnusedPropertyKind.Media;
            }

            if (contentType.NodeObjectType == UmbracoConstants.ObjectTypes.MemberType)
            {
                return UnusedPropertyKind.Member;
            }

            return null;
        }

        public HashSet<int> GetCompositionClosure(int contentTypeId)
        {
            if (_compositionClosures.TryGetValue(contentTypeId, out HashSet<int>? knownClosure))
            {
                return knownClosure;
            }

            var closure = new HashSet<int>();
            var pending = new Stack<int>();
            pending.Push(contentTypeId);
            while (pending.Count > 0)
            {
                int typeId = pending.Pop();
                bool isNew = closure.Add(typeId);
                if (isNew == false)
                {
                    continue;
                }

                List<int>? parentIds = _compositionsByTypeId.GetValueOrDefault(typeId);
                if (parentIds == null)
                {
                    continue;
                }

                foreach (int parentId in parentIds)
                {
                    pending.Push(parentId);
                }
            }

            _compositionClosures[contentTypeId] = closure;

            return closure;
        }

        public Dictionary<string, PropertyTypeRowModel> GetCompositionPropertyTypes(int contentTypeId)
        {
            if (_compositionPropertyTypes.TryGetValue(contentTypeId, out Dictionary<string, PropertyTypeRowModel>? knownPropertyTypes))
            {
                return knownPropertyTypes;
            }

            var propertyTypes = new Dictionary<string, PropertyTypeRowModel>(StringComparer.OrdinalIgnoreCase);

            List<PropertyTypeRowModel>? ownPropertyTypes = _propertyTypesByTypeId.GetValueOrDefault(contentTypeId);
            if (ownPropertyTypes != null)
            {
                foreach (PropertyTypeRowModel propertyType in ownPropertyTypes)
                {
                    propertyTypes.TryAdd(propertyType.Alias, propertyType);
                }
            }

            foreach (int typeId in GetCompositionClosure(contentTypeId))
            {
                List<PropertyTypeRowModel>? typeProperties = _propertyTypesByTypeId.GetValueOrDefault(typeId);
                if (typeProperties == null)
                {
                    continue;
                }

                foreach (PropertyTypeRowModel propertyType in typeProperties)
                {
                    propertyTypes.TryAdd(propertyType.Alias, propertyType);
                }
            }

            _compositionPropertyTypes[contentTypeId] = propertyTypes;

            return propertyTypes;
        }

        public HashSet<int> GetElementTypeIds()
        {
            var elementTypeIds = new HashSet<int>();
            foreach (ContentTypeRowModel contentType in ContentTypes.Values)
            {
                if (contentType.IsElement == false)
                {
                    continue;
                }

                foreach (int typeId in GetCompositionClosure(contentType.Id))
                {
                    elementTypeIds.Add(typeId);
                }
            }

            return elementTypeIds;
        }

        public List<ContentTypeRowModel> GetComposingTypes(int contentTypeId)
        {
            var composingTypes = new List<ContentTypeRowModel>();
            foreach (ContentTypeRowModel contentType in ContentTypes.Values)
            {
                if (contentType.Id == contentTypeId)
                {
                    continue;
                }

                bool composesType = GetCompositionClosure(contentType.Id).Contains(contentTypeId);
                if (composesType)
                {
                    composingTypes.Add(contentType);
                }
            }

            return composingTypes;
        }

        public PropertyGroupRowModel? GetGroup(PropertyTypeRowModel propertyType)
        {
            if (propertyType.PropertyTypeGroupId == null)
            {
                return null;
            }

            PropertyGroupRowModel? group = Groups.GetValueOrDefault(propertyType.PropertyTypeGroupId.Value);

            return group;
        }

        public PropertyGroupRowModel? GetTab(PropertyGroupRowModel group)
        {
            if (group.Type == _tabGroupType)
            {
                return group;
            }

            string? alias = group.Alias;
            int separatorIndex = alias?.IndexOf(_groupAliasSeparator) ?? -1;
            if (alias == null || separatorIndex <= 0)
            {
                return null;
            }

            string tabAlias = alias.Substring(0, separatorIndex);
            foreach (PropertyGroupRowModel candidate in Groups.Values)
            {
                bool isTab = candidate.ContentTypeId == group.ContentTypeId
                    && candidate.Type == _tabGroupType
                    && string.Equals(candidate.Alias, tabAlias, StringComparison.OrdinalIgnoreCase);

                if (isTab)
                {
                    return candidate;
                }
            }

            return null;
        }
    }
}
