using System.Reflection.Metadata;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public class GeneratedModels
    {
        public HashSet<EntityHandle> Members { get; } = new();

        public Dictionary<string, HashSet<string>> NamesByAlias { get; } = new(StringComparer.OrdinalIgnoreCase);

        public HashSet<string> InterfaceAssemblies { get; } = new(StringComparer.OrdinalIgnoreCase);
    }

    // Finds the models that ModelsBuilder generated into an assembly. They name every alias, so a name there is not a use, only other code that reads a model is
    public static class GeneratedModelReader
    {
        private const string _modelAttribute = "PublishedModelAttribute";
        private const string _propertyAttribute = "ImplementPropertyTypeAttribute";
        private const string _generatedAttribute = "GeneratedCodeAttribute";
        private const string _generatorName = "Umbraco.ModelsBuilder";
        private const string _staticGetterPrefix = "Get";

        public static GeneratedModels? Read(MetadataReader reader)
        {
            bool canHaveModels = reader.TypeReferences.Any(x => reader.StringComparer.Equals(reader.GetTypeReference(x).Name, _modelAttribute));
            if (canHaveModels == false)
            {
                return null;
            }

            var models = new GeneratedModels();
            foreach (TypeDefinitionHandle handle in reader.TypeDefinitions)
            {
                TypeDefinition type = reader.GetTypeDefinition(handle);
                if (AttributeReader.HasAttribute(reader, type.GetCustomAttributes(), _modelAttribute))
                {
                    AddModel(reader, type, models);
                }
            }

            return models.NamesByAlias.Count == 0 ? null : models;
        }

        // A part of the class that a developer wrote has no GeneratedCode attribute, so what it reads counts
        private static void AddModel(MetadataReader reader, TypeDefinition type, GeneratedModels models)
        {
            foreach (FieldDefinitionHandle handle in type.GetFields())
            {
                if (IsGenerated(reader, reader.GetFieldDefinition(handle).GetCustomAttributes()))
                {
                    models.Members.Add(handle);
                }
            }

            var staticGetters = new HashSet<string>();
            foreach (MethodDefinitionHandle handle in type.GetMethods())
            {
                MethodDefinition method = reader.GetMethodDefinition(handle);
                if (IsGenerated(reader, method.GetCustomAttributes()))
                {
                    models.Members.Add(handle);
                    staticGetters.Add(reader.GetString(method.Name));
                }
            }

            foreach (PropertyDefinitionHandle handle in type.GetProperties())
            {
                PropertyDefinition property = reader.GetPropertyDefinition(handle);
                string? alias = AttributeReader.GetText(reader, property.GetCustomAttributes(), _propertyAttribute);
                if (alias == null || IsGenerated(reader, property.GetCustomAttributes()) == false)
                {
                    continue;
                }

                models.Members.Add(handle);
                models.Members.Add(property.GetAccessors().Getter);

                if (models.NamesByAlias.TryGetValue(alias, out HashSet<string>? names) == false)
                {
                    names = new HashSet<string>();
                    models.NamesByAlias[alias] = names;
                }

                string name = reader.GetString(property.Name);
                names.Add(name);

                // The model of a composition also has a static method for each property
                string staticGetter = _staticGetterPrefix + name;
                if (staticGetters.Contains(staticGetter))
                {
                    names.Add(staticGetter);
                }
            }

            foreach (InterfaceImplementationHandle handle in type.GetInterfaceImplementations())
            {
                string? assembly = GetAssembly(reader, reader.GetInterfaceImplementation(handle).Interface);
                if (assembly != null)
                {
                    models.InterfaceAssemblies.Add(assembly);
                }
            }
        }

        // Other generators use the same attribute, for example the one of gRPC
        public static bool IsGenerated(MetadataReader reader, CustomAttributeHandleCollection attributes)
        {
            string? generator = AttributeReader.GetText(reader, attributes, _generatedAttribute);

            return generator?.StartsWith(_generatorName, StringComparison.Ordinal) == true;
        }

        private static string? GetAssembly(MetadataReader reader, EntityHandle type)
        {
            if (type.Kind == HandleKind.TypeSpecification)
            {
                BlobReader signature = reader.GetBlobReader(reader.GetTypeSpecification((TypeSpecificationHandle)type).Signature);
                if (signature.ReadSignatureTypeCode() != SignatureTypeCode.GenericTypeInstance)
                {
                    return null;
                }

                signature.ReadSignatureTypeCode();
                type = signature.ReadTypeHandle();
            }

            while (type.Kind == HandleKind.TypeReference)
            {
                type = reader.GetTypeReference((TypeReferenceHandle)type).ResolutionScope;
            }

            return type.Kind == HandleKind.AssemblyReference
                ? reader.GetString(reader.GetAssemblyReference((AssemblyReferenceHandle)type).Name)
                : null;
        }
    }
}
