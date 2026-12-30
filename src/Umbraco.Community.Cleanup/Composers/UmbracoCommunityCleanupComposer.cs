using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.DependencyInjection;
using OpenIddict.Validation.AspNetCore;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Core.Notifications;
using Umbraco.Community.Cleanup.Actions;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Authorization;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.Migrations;
using Umbraco.Community.Cleanup.References;
using Umbraco.Community.Cleanup.Settings;
using Umbraco.Community.Cleanup.UnpublishedPages;
using Umbraco.Community.Cleanup.UnusedDataTypes;
using Umbraco.Community.Cleanup.UnusedDictionaryItems;
using Umbraco.Community.Cleanup.UnusedMedia;
using Umbraco.Community.Cleanup.UnusedProperties;

namespace Umbraco.Community.Cleanup.Composers
{
    public class UmbracoCommunityCleanupComposer : IComposer
    {
        public void Compose(IUmbracoBuilder builder)
        {
            builder.Services.AddSingleton<IAuthorizationHandler, CleanupSectionHandler>();
            builder.Services.AddAuthorization(options =>
            {
                options.AddPolicy(Constants.SectionAccessPolicy, policy =>
                {
                    policy.AuthenticationSchemes.Add(OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme);
                    policy.Requirements.Add(new CleanupSectionRequirement());
                });
            });

            builder.Services.AddSingleton<IEnvironmentPermissionCheck, EnvironmentPermissionCheck>();
            builder.Services.AddScoped<IActionLogger, ActionLogger>();
            builder.Services.AddSingleton<IAnalysisRunner, AnalysisRunner>();
            builder.Services.AddSingleton<IAnalysisHistoryService, AnalysisHistoryService>();
            builder.Services.AddSingleton<IExtraSourceReader, ExtraSourceReader>();

            builder.Services.AddScoped<IUnusedDataTypesService, UnusedDataTypesService>();

            builder.Services.AddOptions<UnusedMediaConfiguration>()
                .Bind(builder.Config.GetSection(UnusedMediaConfiguration.ConfigurationName));
            builder.Services.AddSingleton<IMediaCodeReader, MediaCodeReader>();
            builder.Services.AddSingleton<IMediaUsageReader, MediaUsageReader>();
            builder.Services.AddSingleton<IMediaUsageAnalysisService, MediaUsageAnalysisService>();
            builder.Services.AddSingleton<ICleanupAnalysis>(x => (MediaUsageAnalysisService)x.GetRequiredService<IMediaUsageAnalysisService>());
            builder.Services.AddScoped<IUnusedMediaService, UnusedMediaService>();

            builder.Services.AddOptions<UnpublishedPagesConfiguration>()
                .Bind(builder.Config.GetSection(UnpublishedPagesConfiguration.ConfigurationName));
            builder.Services.AddSingleton<IPageLinkReader, PageLinkReader>();
            builder.Services.AddSingleton<IKeptPageReader, KeptPageReader>();
            builder.Services.AddSingleton<IPageLinkAnalysisService, PageLinkAnalysisService>();
            builder.Services.AddSingleton<ICleanupAnalysis>(x => (PageLinkAnalysisService)x.GetRequiredService<IPageLinkAnalysisService>());
            builder.Services.AddScoped<IUnpublishedPagesService, UnpublishedPagesService>();

            builder.Services.AddOptions<CodeScanConfiguration>()
                .Bind(builder.Config.GetSection(CodeScanConfiguration.ConfigurationName));
            builder.Services.AddSingleton<ICodeLiteralReader, CodeLiteralReader>();
            builder.Services.AddSingleton<IViewLiteralReader, ViewLiteralReader>();
            builder.Services.AddSingleton<IDictionaryKeyUseFinder, DictionaryKeyUseFinder>();
            builder.Services.AddScoped<IUnusedDictionaryItemsService, UnusedDictionaryItemsService>();

            builder.Services.AddOptions<UnusedPropertiesConfiguration>()
                .Bind(builder.Config.GetSection(UnusedPropertiesConfiguration.ConfigurationName));
            builder.Services.AddSingleton<IUnusedPropertyUseFinder, UnusedPropertyUseFinder>();
            builder.Services.AddSingleton<IPropertyValueReader, PropertyValueReader>();
            builder.Services.AddSingleton<IUnusedPropertiesAnalysisService, UnusedPropertiesAnalysisService>();
            builder.Services.AddSingleton<ICleanupAnalysis>(x => (UnusedPropertiesAnalysisService)x.GetRequiredService<IUnusedPropertiesAnalysisService>());
            builder.Services.AddScoped<IUnusedPropertiesService, UnusedPropertiesService>();
            builder.Services.AddSingleton<IUnusedPropertiesSiteCheck, UnusedPropertiesSiteCheck>();

            builder.Services.AddScoped<ICleanupSettingsService, CleanupSettingsService>();

            builder.AddNotificationAsyncHandler<UmbracoApplicationStartingNotification, CleanupMigration>();
            builder.AddNotificationHandler<UmbracoApplicationStartedNotification, FirstAnalysisHandler>();
        }
    }
}
