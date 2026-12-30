using System.Reflection.Metadata;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public static class AttributeTextFinder
    {
        private const string _stringType = nameof(PrimitiveTypeCode.String);
        private const string _systemType = "System.Type";

        private static readonly AttributeTypeProvider _typeProvider = new();

        // Attributes that the compiler and the project file add, for example the names of tuple items
        private static readonly List<string> _skippedNamespaces = new List<string>
        {
            "System.Runtime",
            "System.Reflection",
            "System.Diagnostics"
        };

        public static void AddFromAssembly(MetadataReader reader, HashSet<string> texts)
        {
            foreach (CustomAttributeHandle handle in reader.CustomAttributes)
            {
                CustomAttribute attribute = reader.GetCustomAttribute(handle);
                if (IsSkipped(GetNamespace(attribute, reader)))
                {
                    continue;
                }

                CustomAttributeValue<string> value;
                try
                {
                    value = attribute.DecodeValue(_typeProvider);
                }
                catch (BadImageFormatException)
                {
                    continue;
                }

                foreach (CustomAttributeTypedArgument<string> argument in value.FixedArguments)
                {
                    AddTexts(argument.Type, argument.Value, texts);
                }

                foreach (CustomAttributeNamedArgument<string> argument in value.NamedArguments)
                {
                    AddTexts(argument.Type, argument.Value, texts);
                }
            }
        }

        private static void AddTexts(string type, object? value, HashSet<string> texts)
        {
            if (value is IEnumerable<CustomAttributeTypedArgument<string>> items)
            {
                foreach (CustomAttributeTypedArgument<string> item in items)
                {
                    AddTexts(item.Type, item.Value, texts);
                }

                return;
            }

            if (type == _stringType && value is string text)
            {
                texts.Add(text);
            }
        }

        private static bool IsSkipped(string attributeNamespace)
        {
            bool isSkipped = _skippedNamespaces.Any(x => attributeNamespace == x || attributeNamespace.StartsWith(x + ".", StringComparison.Ordinal));

            return isSkipped;
        }

        private static string GetNamespace(CustomAttribute attribute, MetadataReader reader)
        {
            if (attribute.Constructor.Kind == HandleKind.MethodDefinition)
            {
                MethodDefinition method = reader.GetMethodDefinition((MethodDefinitionHandle)attribute.Constructor);
                TypeDefinition definition = reader.GetTypeDefinition(method.GetDeclaringType());

                return reader.GetString(definition.Namespace);
            }

            MemberReference constructor = reader.GetMemberReference((MemberReferenceHandle)attribute.Constructor);
            if (constructor.Parent.Kind != HandleKind.TypeReference)
            {
                return string.Empty;
            }

            TypeReference reference = reader.GetTypeReference((TypeReferenceHandle)constructor.Parent);

            return reader.GetString(reference.Namespace);
        }

        private class AttributeTypeProvider : ICustomAttributeTypeProvider<string>
        {
            public string GetPrimitiveType(PrimitiveTypeCode typeCode)
            {
                return typeCode.ToString();
            }

            public string GetSystemType()
            {
                return _systemType;
            }

            public string GetSZArrayType(string elementType)
            {
                return elementType + "[]";
            }

            public string GetTypeFromDefinition(MetadataReader reader, TypeDefinitionHandle handle, byte rawTypeKind)
            {
                TypeDefinition definition = reader.GetTypeDefinition(handle);

                return reader.GetString(definition.Namespace) + "." + reader.GetString(definition.Name);
            }

            public string GetTypeFromReference(MetadataReader reader, TypeReferenceHandle handle, byte rawTypeKind)
            {
                TypeReference reference = reader.GetTypeReference(handle);

                return reader.GetString(reference.Namespace) + "." + reader.GetString(reference.Name);
            }

            public string GetTypeFromSerializedName(string name)
            {
                return name;
            }

            // The size of an enum of another assembly is not known here, nearly all of them are int
            public PrimitiveTypeCode GetUnderlyingEnumType(string type)
            {
                return PrimitiveTypeCode.Int32;
            }

            public bool IsSystemType(string type)
            {
                return type == _systemType;
            }
        }
    }
}
