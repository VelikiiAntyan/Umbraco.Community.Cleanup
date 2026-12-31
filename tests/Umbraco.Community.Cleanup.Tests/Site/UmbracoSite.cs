using System.Reflection;
using System.Runtime.Loader;
using Microsoft.AspNetCore.Builder;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Serilog;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.PropertyEditors;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Serialization;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Core.Strings;
using Umbraco.Cms.Infrastructure.Scoping;
using Umbraco.Community.Cleanup.Actions;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.Tests.Site;
using Umbraco.Extensions;
using UmbracoConstants = Umbraco.Cms.Core.Constants;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace Umbraco.Community.Cleanup.Tests.Site
{
    // A real Umbraco with the plugin, on a new SQLite database. All database tests share it, so a test looks only at the items that it made itself
    public sealed class UmbracoSite : IAsyncLifetime
    {
        public const string LinksTable = "madeUpLinks";
        public const string SkippedType = "skippedPage";
        public const string KeepProperty = "keepPage";
        public const string MediaInCode = "/media/incode/logo.png";
        public const string MediaInSetting = "/media/insetting/logo.png";

        public static readonly Guid UserKey = UmbracoConstants.Security.SuperUserKey;

        private const string _code = """
            public class Code
            {
                public const string Exact = "Site.InCode";
                public const string Prefix = "Errors.";
                public const string ShortPrefix = "Ab.";
                public const string Property = "propertyInCode";
                public const string Logo = "/media/incode/logo.png";

                public string Read(Umbraco.Cms.Core.Dictionary.ICultureDictionary dictionary, string name) => dictionary["Search" + name];
            }
            """;

        private readonly SiteFolder _folder = new();
        private WebApplication? _app;

        public ListLogger<ActionLogger> ActionLog { get; } = new();

        public static string NewName(string start = "item")
        {
            return start + Guid.NewGuid().ToString("N");
        }

        public T Get<T>() where T : notnull
        {
            return _app!.Services.GetRequiredService<T>();
        }

        // Returns the path of the view
        public string AddView(string view)
        {
            string path = $"Views/{NewName()}.cshtml";
            _folder.AddFile(path, view);

            return path;
        }

        public void AddWebFile(string relativePath, string text)
        {
            _folder.AddFile("wwwroot/" + relativePath, text);
        }

        public void AddLink(string column, object value)
        {
            Execute($"INSERT INTO {LinksTable} ({column}) VALUES (@0)", value);
        }

        public void Execute(string sql, params object[] parameters)
        {
            using IScope scope = Get<IScopeProvider>().CreateScope(autoComplete: true);
            scope.Database.Execute(sql, parameters);
        }

        public async Task<IDictionaryItem> AddDictionaryItem(string text)
        {
            ILanguage? language = await Get<ILanguageService>().GetAsync("en-US");
            var item = new DictionaryItem(NewName("text")) { Translations = new[] { new DictionaryTranslation(language!, text) } };
            Attempt<IDictionaryItem, DictionaryItemOperationStatus> attempt = await Get<IDictionaryItemService>().CreateAsync(item, UserKey);
            Assert.True(attempt.Success, attempt.Status.ToString());

            return attempt.Result;
        }

        public async Task<IUserGroup> AddUserGroup(int? startContentId = null, int? startMediaId = null)
        {
            string name = NewName("group");
            var group = new UserGroup(Get<IShortStringHelper>()) { Alias = name, Name = name, StartContentId = startContentId, StartMediaId = startMediaId };
            Attempt<IUserGroup, UserGroupOperationStatus> attempt = await Get<IUserGroupService>().CreateAsync(group, UserKey);
            Assert.True(attempt.Success, attempt.Status.ToString());

            return attempt.Result;
        }

        public IUser AddUser(int[]? startContentIds = null, int[]? startMediaIds = null)
        {
            string name = NewName("user");
            IUser user = Get<IUserService>().CreateUserWithIdentity(name, $"{name}@example.com");
            user.StartContentIds = startContentIds;
            user.StartMediaIds = startMediaIds;
            Get<IUserService>().Save(user);

            return user;
        }

        public async Task Analyze(string name)
        {
            var runner = Get<IAnalysisRunner>();
            ICleanupAnalysis analysis = _app!.Services.GetServices<ICleanupAnalysis>().Single(x => x.Name == name);
            runner.Start(analysis);

            AnalysisStatusModel status = runner.GetStatus(name);
            while (status.IsQueued || status.IsRunning)
            {
                await Task.Delay(20);
                status = runner.GetStatus(name);
            }

            Assert.False(status.LastRunFailed);
            Assert.NotNull(status.LastAnalysisFinished);
        }

        public async Task<IDataType> AddDataType(string editorAlias = UmbracoConstants.PropertyEditors.Aliases.TextBox, Dictionary<string, object>? settings = null)
        {
            Assert.True(Get<PropertyEditorCollection>().TryGet(editorAlias, out IDataEditor? editor));
            var dataType = new DataType(editor, Get<IConfigurationEditorJsonSerializer>())
            {
                Name = NewName(),
                EditorUiAlias = editorAlias,
                ConfigurationData = settings ?? new Dictionary<string, object>()
            };

            Attempt<IDataType, DataTypeOperationStatus> attempt = await Get<IDataTypeService>().CreateAsync(dataType, UserKey);
            Assert.True(attempt.Success, attempt.Status.ToString());

            return attempt.Result;
        }

        public async Task<IPropertyType> NewProperty(string alias, Guid? dataTypeKey = null)
        {
            IDataType? dataType = await Get<IDataTypeService>().GetAsync(dataTypeKey ?? UmbracoConstants.DataTypes.Guids.TextareaGuid);
            var property = new PropertyType(Get<IShortStringHelper>(), dataType!, alias) { Name = alias };

            return property;
        }

        public ContentType NewDocumentType(params IPropertyType[] properties)
        {
            string alias = NewName("type");
            var type = new ContentType(Get<IShortStringHelper>(), UmbracoConstants.System.Root) { Alias = alias, Name = alias };
            AddProperties(type, properties);

            return type;
        }

        public async Task<ContentType> AddDocumentType(params IPropertyType[] properties)
        {
            ContentType type = NewDocumentType(properties);
            await Save(type);

            return type;
        }

        public async Task Save(IContentType type)
        {
            Attempt<ContentTypeOperationStatus> attempt = await Get<IContentTypeService>().CreateAsync(type, UserKey);
            Assert.True(attempt.Success, attempt.Result.ToString());
        }

        public static void AddProperties(IContentTypeBase type, params IPropertyType[] properties)
        {
            foreach (IPropertyType property in properties)
            {
                type.AddPropertyType(property, "content", "Content");
            }
        }

        public async ValueTask InitializeAsync()
        {
            AssemblyLoadContext.Default.Resolving += LoadFromTestFolder;
            _folder.AddAssembly("Site", _code);
            _folder.CreateEnvironment();

            WebApplicationBuilder builder = WebApplication.CreateBuilder(new WebApplicationOptions { ContentRootPath = _folder.Path });
            builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:umbracoDbDSN"] = $"Data Source={_folder.Path}Umbraco.sqlite.db;Cache=Shared;Foreign Keys=True;Pooling=True",
                ["ConnectionStrings:umbracoDbDSN_ProviderName"] = "Microsoft.Data.Sqlite",
                ["Umbraco:CMS:Unattended:InstallUnattended"] = "true",
                ["Umbraco:CMS:Unattended:UnattendedUserName"] = "Admin",
                ["Umbraco:CMS:Unattended:UnattendedUserEmail"] = "admin@example.com",
                ["Umbraco:CMS:Unattended:UnattendedUserPassword"] = "Made-Up-1234",
                ["Umbraco:CMS:ModelsBuilder:ModelsMode"] = "Nothing",
                ["Site:Logo"] = MediaInSetting,
                ["UmbracoCommunityCleanup:CodeScan:Assemblies:0"] = "Site",
                ["UmbracoCommunityCleanup:UnusedMedia:ExtraSources:0:Table"] = LinksTable,
                ["UmbracoCommunityCleanup:UnusedMedia:ExtraSources:0:Column"] = "linkText",
                ["UmbracoCommunityCleanup:UnusedMedia:ExtraSources:1:Table"] = LinksTable,
                ["UmbracoCommunityCleanup:UnusedMedia:ExtraSources:1:Column"] = "mediaId",
                ["UmbracoCommunityCleanup:UnusedMedia:ExtraSources:1:Format"] = "Id",
                ["UmbracoCommunityCleanup:UnpublishedPages:ExtraSources:0:Table"] = LinksTable,
                ["UmbracoCommunityCleanup:UnpublishedPages:ExtraSources:0:Column"] = "linkText",
                ["UmbracoCommunityCleanup:UnpublishedPages:ExtraSources:1:Table"] = LinksTable,
                ["UmbracoCommunityCleanup:UnpublishedPages:ExtraSources:1:Column"] = "pageId",
                ["UmbracoCommunityCleanup:UnpublishedPages:ExtraSources:1:Format"] = "Id",
                ["UmbracoCommunityCleanup:UnpublishedPages:SkipDocumentTypes:0"] = SkippedType,
                ["UmbracoCommunityCleanup:UnpublishedPages:KeepPagesWithValueIn:0"] = KeepProperty
            });

            builder.CreateUmbracoBuilder()
                .AddBackOffice()
                .AddComposers()
                .Build();

            builder.Services.AddSingleton<IBackOfficeSecurityAccessor, SuperUserAccessor>();
            builder.Services.AddSingleton<ILogger<ActionLogger>>(ActionLog);

            _app = builder.Build();
            await _app.BootUmbracoAsync();

            Assert.Equal(RuntimeLevel.Run, Get<IRuntimeState>().Level);

            Execute($"CREATE TABLE {LinksTable} (linkText TEXT NULL, mediaId INTEGER NULL, pageId INTEGER NULL)");
        }

        public async ValueTask DisposeAsync()
        {
            if (_app != null)
            {
                await _app.StopAsync();
                await _app.DisposeAsync();
            }

            await Log.CloseAndFlushAsync();
            SqliteConnection.ClearAllPools();
            _folder.Dispose();
            AssemblyLoadContext.Default.Resolving -= LoadFromTestFolder;
        }

        // Umbraco loads every DLL next to the tests, also those of the test runner, which .NET does not find by their names
        private static Assembly? LoadFromTestFolder(AssemblyLoadContext context, AssemblyName name)
        {
            string folder = Path.GetDirectoryName(typeof(UmbracoSite).Assembly.Location)!;
            string path = Path.Combine(folder, name.Name + ".dll");

            return System.IO.File.Exists(path) ? context.LoadFromAssemblyPath(path) : null;
        }

        // The lists show only what the current user may see
        private class SuperUserAccessor(IUserService userService) : IBackOfficeSecurityAccessor, IBackOfficeSecurity
        {
            public IBackOfficeSecurity BackOfficeSecurity => this;

            public IUser? CurrentUser => userService.GetAsync(UserKey).GetAwaiter().GetResult();

            public bool IsAuthenticated()
            {
                return true;
            }

            public bool UserHasSectionAccess(string section, IUser user)
            {
                return true;
            }
        }
    }

    [CollectionDefinition(nameof(UmbracoCollection))]
    public class UmbracoCollection : ICollectionFixture<UmbracoSite>
    {
    }
}
