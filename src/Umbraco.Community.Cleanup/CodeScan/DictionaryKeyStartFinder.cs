using System.Reflection.Metadata;
using System.Reflection.PortableExecutable;
using System.Text.RegularExpressions;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public static class DictionaryKeyStartFinder
    {
        private const int _minKeyStartLength = 4;

        private const string _interpolationType = "DefaultInterpolatedStringHandler.";
        private const string _interpolationStart = "DefaultInterpolatedStringHandler..ctor";
        private const string _interpolationText = "DefaultInterpolatedStringHandler.AppendLiteral";

        private static readonly HashSet<string> _joinMethods = new() { "String.Concat", "String.Format" };
        private static readonly Regex _viewKeyStartRegex = new Regex("Dictionary\\w*\\s*[(\\[]\\s*\\$?\"([^\"{\\r\\n]+)(?:\"\\s*\\+|\\{)", RegexOptions.Compiled);

        public static void AddFromAssembly(PEReader peReader, MetadataReader reader, HashSet<string> keyStarts)
        {
            foreach (MethodDefinitionHandle handle in reader.MethodDefinitions)
            {
                List<MethodCodeItem> code = MethodCodeReader.Read(peReader, reader, handle);
                AddFromMethod(code, reader, keyStarts);
            }
        }

        public static void AddFromView(string code, HashSet<string> keyStarts)
        {
            foreach (Match match in _viewKeyStartRegex.Matches(code))
            {
                string text = match.Groups[1].Value;
                if (IsKeyStart(text))
                {
                    keyStarts.Add(text);
                }
            }
        }

        private static void AddFromMethod(List<MethodCodeItem> code, MetadataReader reader, HashSet<string> keyStarts)
        {
            var texts = new List<string>();
            var joinedTexts = new List<string>();
            bool isInterpolationEmpty = false;

            foreach (MethodCodeItem item in code)
            {
                if (item.Text != null)
                {
                    texts.Add(item.Text);
                    continue;
                }

                if (item.IsCall == false)
                {
                    continue;
                }

                string methodName = MethodCodeReader.GetMethodName(reader, item.Method);

                bool isFirstInterpolationText = methodName == _interpolationText && isInterpolationEmpty && texts.Count > 0;
                if (isFirstInterpolationText)
                {
                    joinedTexts.Add(texts[^1]);
                }

                bool isInterpolation = methodName.StartsWith(_interpolationType, StringComparison.Ordinal);
                if (isInterpolation)
                {
                    isInterpolationEmpty = methodName == _interpolationStart;
                    continue;
                }

                if (_joinMethods.Contains(methodName))
                {
                    joinedTexts.AddRange(texts);
                    texts.Clear();
                    continue;
                }

                if (IsDictionaryMethod(methodName))
                {
                    AddKeyStarts(joinedTexts, keyStarts);
                    joinedTexts.Clear();
                    texts.Clear();
                    continue;
                }

                if (ReturnsNothing(reader, item.Method))
                {
                    joinedTexts.Clear();
                    texts.Clear();
                }
            }
        }

        private static void AddKeyStarts(List<string> joinedTexts, HashSet<string> keyStarts)
        {
            foreach (string joinedText in joinedTexts)
            {
                string text = joinedText.Split('{')[0];
                if (IsKeyStart(text))
                {
                    keyStarts.Add(text);
                }
            }
        }

        private static bool ReturnsNothing(MetadataReader reader, EntityHandle handle)
        {
            if (handle.Kind == HandleKind.MethodSpecification)
            {
                handle = reader.GetMethodSpecification((MethodSpecificationHandle)handle).Method;
            }

            BlobHandle signatureHandle = handle.Kind == HandleKind.MethodDefinition
                ? reader.GetMethodDefinition((MethodDefinitionHandle)handle).Signature
                : reader.GetMemberReference((MemberReferenceHandle)handle).Signature;

            BlobReader signature = reader.GetBlobReader(signatureHandle);
            SignatureHeader header = signature.ReadSignatureHeader();
            if (header.IsGeneric)
            {
                signature.ReadCompressedInteger();
            }

            signature.ReadCompressedInteger();
            bool returnsNothing = signature.ReadSignatureTypeCode() == SignatureTypeCode.Void;

            return returnsNothing;
        }

        private static bool IsKeyStart(string text)
        {
            if (text.Length < _minKeyStartLength)
            {
                return false;
            }

            bool hasWhitespace = text.Any(char.IsWhiteSpace);

            return hasWhitespace == false;
        }

        private static bool IsDictionaryMethod(string methodName)
        {
            string[] parts = methodName.Split('.', 2);
            string typeName = parts[0];
            string name = parts[1];

            bool isDictionaryType = typeName.Contains("CultureDictionary", StringComparison.Ordinal) || typeName.Contains("DictionaryItem", StringComparison.Ordinal);
            bool isDictionaryName = name.Contains("Dictionary", StringComparison.Ordinal) && name.Contains("ToDictionary", StringComparison.Ordinal) == false;

            return isDictionaryType || isDictionaryName;
        }
    }
}
