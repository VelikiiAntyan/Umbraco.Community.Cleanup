using System.Reflection;
using Microsoft.Extensions.DependencyInjection;

namespace Umbraco.Community.Cleanup.Authorization
{
    public interface IEnvironmentPermissionCheck
    {
        bool IsDenied(string permission);
    }

    // From 17.9.0 a site can forbid changes to its schema (Environment Permissions). Only Umbraco's own controllers check that.
    // The plugin is built against an older Umbraco that does not have it yet, so the service is found by its name.
    public class EnvironmentPermissionCheck : IEnvironmentPermissionCheck
    {
        public const string DeleteDictionaryItem = "Umb.DictionaryItem.Delete";
        public const string DeleteDataType = "Umb.DataType.Delete";
        public const string UpdateDocumentType = "Umb.DocumentType.Update";
        public const string UpdateMediaType = "Umb.MediaType.Update";
        public const string UpdateMemberType = "Umb.MemberType.Update";

        private const string _serviceTypeName = "Umbraco.Cms.Core.Permissions.IEnvironmentPermissions";
        private const string _isDeniedMethodName = "IsDenied";

        private readonly Func<string, bool>? _isDenied;

        public EnvironmentPermissionCheck(IServiceProvider serviceProvider)
        {
            Type? serviceType = typeof(Umbraco.Cms.Core.Constants).Assembly.GetType(_serviceTypeName);
            if (serviceType == null)
            {
                return;
            }

            // A missing method must not look like "nothing is denied"
            MethodInfo isDenied = serviceType.GetMethod(_isDeniedMethodName, new[] { typeof(string) })
                ?? throw new MissingMethodException(_serviceTypeName, _isDeniedMethodName);

            _isDenied = isDenied.CreateDelegate<Func<string, bool>>(serviceProvider.GetRequiredService(serviceType));
        }

        public bool IsDenied(string permission)
        {
            return _isDenied != null && _isDenied(permission);
        }
    }
}
