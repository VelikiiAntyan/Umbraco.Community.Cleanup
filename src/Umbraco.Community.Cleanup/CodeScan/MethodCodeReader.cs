using System.Reflection;
using System.Reflection.Emit;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Reflection.PortableExecutable;

namespace Umbraco.Community.Cleanup.CodeScan
{
    public class MethodCodeItem
    {
        public string? Text { get; set; }

        public EntityHandle Method { get; set; }

        public bool IsCall { get; set; }
    }

    // Reads the texts and the methods that the code of a method names, in their order
    public static class MethodCodeReader
    {
        private const byte _twoByteOpCodePrefix = 0xFE;
        private const int _userStringOffsetMask = 0xFFFFFF;

        private static readonly Dictionary<int, OpCode> _opCodes = ReadOpCodes();

        public static List<MethodCodeItem> Read(PEReader peReader, MetadataReader reader, MethodDefinitionHandle handle)
        {
            var items = new List<MethodCodeItem>();

            MethodDefinition method = reader.GetMethodDefinition(handle);
            if (method.RelativeVirtualAddress == 0)
            {
                return items;
            }

            BlobReader il = peReader.GetMethodBody(method.RelativeVirtualAddress).GetILReader();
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
                        UserStringHandle textHandle = MetadataTokens.UserStringHandle(il.ReadInt32() & _userStringOffsetMask);
                        items.Add(new MethodCodeItem { Text = reader.GetUserString(textHandle) });
                        break;
                    case OperandType.InlineMethod:
                        items.Add(new MethodCodeItem { Method = MetadataTokens.EntityHandle(il.ReadInt32()), IsCall = true });
                        break;
                    case OperandType.InlineTok:
                        // An expression, for example x => x.Title, names its method in a token
                        EntityHandle token = MetadataTokens.EntityHandle(il.ReadInt32());
                        if (IsMethod(reader, token))
                        {
                            items.Add(new MethodCodeItem { Method = token });
                        }

                        break;
                    default:
                        SkipOperand(ref il, opCode.OperandType);
                        break;
                }
            }

            return items;
        }

        // The name of the type without its namespace, a dot and the name of the method
        public static string GetMethodName(MetadataReader reader, EntityHandle handle)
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

        private static bool IsMethod(MetadataReader reader, EntityHandle handle)
        {
            if (handle.Kind == HandleKind.MemberReference)
            {
                MemberReference member = reader.GetMemberReference((MemberReferenceHandle)handle);

                return member.GetKind() == MemberReferenceKind.Method;
            }

            return handle.Kind == HandleKind.MethodDefinition || handle.Kind == HandleKind.MethodSpecification;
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
