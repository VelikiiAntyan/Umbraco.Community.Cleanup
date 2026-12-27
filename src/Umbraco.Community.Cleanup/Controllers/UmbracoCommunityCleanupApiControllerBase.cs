using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Api.Common.Attributes;
using Umbraco.Cms.Api.Common.Filters;
using Umbraco.Cms.Web.Common.Routing;

namespace Umbraco.Community.Cleanup.Controllers
{
    [ApiController]
    [BackOfficeRoute("umbracocommunitycleanup/api/v{version:apiVersion}")]
    [Authorize(Policy = Constants.SectionAccessPolicy)]
    [MapToApi(Constants.ApiName)]
    [JsonOptionsName(Umbraco.Cms.Core.Constants.JsonOptionsNames.BackOffice)]
    public class UmbracoCommunityCleanupApiControllerBase : ControllerBase
    {
    }
}
