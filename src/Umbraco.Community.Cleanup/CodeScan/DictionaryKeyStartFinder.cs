using System.Reflection;
using System.Reflection.Emit;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Reflection.PortableExecutable;
using System.Text.RegularExpressions;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public static class DictionaryKeyStartFinder
    {
        private const int _minKeyStartLength = 4;

        private const byte _twoByteOpCodePrefix = 0xFE;
        private const int _userStringOffsetMask = 0xFFFFFF;
        private const string _interpolationType = "DefaultInterpolatedStringHandler.";
        private const string _interpolationStart = "DefaultInterpolatedStringHandler..ctor";
        private const string _interpolationText = "DefaultInterpolatedStringHandler.AppendLiteral";

        private static readonly Dictionary<int, OpCode> _opCodes = ReadOpCodes();
        private static readonly HashSet<string> _joinMethods = new() { "String.Concat", "String.Format" };
        private static readonly Regex _viewKeyStartRegex = new Regex("Dictionary\\w*\\s*[(\\[]\\s*\\$?\"([^\"{\\r\\n]+)(?:\"\\s*\\+|\\{)", RegexOptions.Compiled);

        public static void AddFromAssembly(PEReader peReader, MetadataReader reader, HashSet<string> keyStarts)
        {
            foreach (MethodDefinitionHandle handle in reader.MethodDefinitions)
            {
                MethodDefinition method = reader.GetMethodDefinition(handle);
                if (method.RelativeVirtualAddress == 0)
                {
                    continue;
                }

                MethodBodyBlock body = peReader.GetMethodBody(method.RelativeVirtualAddress);
                AddFromMethod(body.GetILReader(), reader, keyStarts);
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

        private static void AddFromMethod(BlobReader il, MetadataReader reader, HashSet<string> keyStarts)
        {
            var texts = new List<string>();
            var joinedTexts = new List<string>();
            bool isInterpolationEmpty = false;

            while (il.RemainingBytes > 0)
            {
                int code = il.ReadByte();
                if (code == _twoByteOpCodePrefix)
                {
                    code = (code << 8) | il.ReadByte();
                }

                OpCode opCode = _opCodes[code];
                switch (opCode.OperandType)
                {
                    case OperandType.InlineString:
                        int stringToken = il.ReadInt32();
                        texts.Add(reader.GetUserString(MetadataTokens.UserStringHandle(stringToken & _userStringOffsetMask)));
                        break;
                    case OperandType.InlineMethod:
                        EntityHandle handle = MetadataTokens.EntityHandle(il.ReadInt32());
                        string methodName = GetMethodName(reader, handle);

                        bool isFirstInterpolationText = methodName == _interpolationText && isInterpolationEmpty && texts.Count > 0;
                        if (isFirstInterpolationText)
                        {
                            joinedTexts.Add(texts[^1]);
                        }

                        bool isInterpolation = methodName.StartsWith(_interpolationType, StringComparison.Ordinal);
                        if (isInterpolation)
                        {
                            isInterpolationEmpty = methodName == _interpolationStart;
                            break;
                        }

                        if (_joinMethods.Contains(methodName))
                        {
                            joinedTexts.AddRange(texts);
                            texts.Clear();
                            break;
                        }

                        if (IsDictionaryMethod(methodName))
                        {
                            AddKeyStarts(joinedTexts, keyStarts);
                            joinedTexts.Clear();
                            texts.Clear();
                            break;
                        }

                        if (ReturnsNothing(reader, handle))
                        {
                            joinedTexts.Clear();
                            texts.Clear();
                        }

                        break;
                    default:
                        SkipOperand(ref il, opCode.OperandType);
                        break;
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

        private static void SkipOperand(ref BlobReader il, OperandType operandType)
        {
            switch (operandType)
            {
                case OperandType.InlineNone:
                    break;
                case OperandType.ShortInlineBrTarget:
                case OperandType.ShortInlineI:
                case OperandType.ShortInlineVar:
                    il.ReadByte();
                    break;
                case OperandType.InlineVar:
                    il.ReadUInt16();
                    break;
                case OperandType.InlineI8:
                case OperandType.InlineR:
                    il.ReadInt64();
                    break;
                case OperandType.InlineSwitch:
                    int targetCount = il.ReadInt32();
                    il.Offset += targetCount * sizeof(int);
                    break;
                default:
                    il.ReadInt32();
                    break;
            }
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

        private static string GetMethodName(MetadataReader reader, EntityHandle handle)
        {
            if (handle.Kind == HandleKind.MethodSpecification)
            {
                handle = reader.GetMethodSpecification((MethodSpecificationHandle)handle).Method;
            }

            if (handle.Kind == HandleKind.MethodDefinition)
            {
                MethodDefinition method = reader.GetMethodDefinition((MethodDefinitionHandle)handle);
                TypeDefinition type = reader.GetTypeDefinition(method.GetDeclaringType());

                return reader.GetString(type.Name) + "." + reader.GetString(method.Name);
            }

            MemberReference member = reader.GetMemberReference((MemberReferenceHandle)handle);
            string typeName = string.Empty;
            if (member.Parent.Kind == HandleKind.TypeReference)
            {
                typeName = reader.GetString(reader.GetTypeReference((TypeReferenceHandle)member.Parent).Name);
            }

            return typeName + "." + reader.GetString(member.Name);
        }

        private static Dictionary<int, OpCode> ReadOpCodes()
        {
            var opCodes = new Dictionary<int, OpCode>();
            foreach (FieldInfo field in typeof(OpCodes).GetFields(BindingFlags.Public | BindingFlags.Static))
            {
                var opCode = (OpCode)field.GetValue(null)!;
                opCodes[(ushort)opCode.Value] = opCode;
            }

            return opCodes;
        }
    }
}
