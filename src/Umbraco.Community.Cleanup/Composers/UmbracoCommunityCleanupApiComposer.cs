using Asp.Versioning;
using Microsoft.AspNetCore.Mvc.ApiExplorer;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Api.Management.OpenApi;
using Umbraco.Cms.Api.Common.OpenApi;

namespace Umbraco.Community.Cleanup.Composers
{
    public class UmbracoCommunityCleanupApiComposer : IComposer
    {
        public void Compose(IUmbracoBuilder builder)
        {
            builder.Services.AddSingleton<IOperationIdHandler, CustomOperationHandler>();

            builder.Services.Configure<SwaggerGenOptions>(opt =>
            {
                // The TypeScript client is generated from this document
                opt.SwaggerDoc(Constants.ApiName, new OpenApiInfo
                {
                    Title = "Umbraco Community Cleanup Backoffice API",
                    Version = "1.0"
                });

                opt.OperationFilter<UmbracoCommunityCleanupOperationSecurityFilter>();
            });
        }

        public class UmbracoCommunityCleanupOperationSecurityFilter : BackOfficeSecurityRequirementsOperationFilterBase
        {
            protected override string ApiName => Constants.ApiName;
        }

        // Operation ids like those of the Management API, such as GetSettings, so the generated TypeScript client gets readable function names
        public class CustomOperationHandler : OperationIdHandler
        {
            public CustomOperationHandler(IOptions<ApiVersioningOptions> apiVersioningOptions) : base(apiVersioningOptions)
            {
            }

            protected override bool CanHandle(ApiDescription apiDescription, ControllerActionDescriptor controllerActionDescriptor)
            {
                return controllerActionDescriptor.ControllerTypeInfo.Namespace?.StartsWith("Umbraco.Community.Cleanup.Controllers", comparisonType: StringComparison.InvariantCultureIgnoreCase) is true;
            }
        }
    }
}
