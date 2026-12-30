using System.Reflection.Metadata;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public static class AttributeReader
    {
        public static (string Namespace, string Name) GetAttributeType(MetadataReader reader, CustomAttribute attribute)
        {
            if (attribute.Constructor.Kind == HandleKind.MethodDefinition)
            {
                MethodDefinition method = reader.GetMethodDefinition((MethodDefinitionHandle)attribute.Constructor);
                TypeDefinition definition = reader.GetTypeDefinition(method.GetDeclaringType());

                return (reader.GetString(definition.Namespace), reader.GetString(definition.Name));
            }

            MemberReference constructor = reader.GetMemberReference((MemberReferenceHandle)attribute.Constructor);
            if (constructor.Parent.Kind != HandleKind.TypeReference)
            {
                return (string.Empty, string.Empty);
            }

            TypeReference reference = reader.GetTypeReference((TypeReferenceHandle)constructor.Parent);

            return (reader.GetString(reference.Namespace), reader.GetString(reference.Name));
        }

        public static bool HasAttribute(MetadataReader reader, CustomAttributeHandleCollection attributes, string name)
        {
            return FindAttribute(reader, attributes, name) != null;
        }

        // The first argument of the attribute, which has to be a text
        public static string? GetText(MetadataReader reader, CustomAttributeHandleCollection attributes, string name)
        {
            CustomAttribute? attribute = FindAttribute(reader, attributes, name);
            if (attribute == null)
            {
                return null;
            }

            BlobReader value = reader.GetBlobReader(attribute.Value.Value);
            value.ReadUInt16();

            return value.ReadSerializedString();
        }

        private static CustomAttribute? FindAttribute(MetadataReader reader, CustomAttributeHandleCollection attributes, string name)
        {
            foreach (CustomAttributeHandle handle in attributes)
            {
                CustomAttribute attribute = reader.GetCustomAttribute(handle);
                if (GetAttributeType(reader, attribute).Name == name)
                {
                    return attribute;
                }
            }

            return null;
        }
    }
}
