using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Web.Common.Authorization;
using Umbraco.Community.Cleanup.Authorization;
using Umbraco.Community.Cleanup.UnusedDictionaryItems;
using Umbraco.Community.Cleanup.UnusedDictionaryItems.Models;

namespace Umbraco.Community.Cleanup.Controllers
{
    [ApiVersion("1.0")]
    [ApiExplorerSettings(GroupName = "Unused dictionary items")]
    [Authorize(Policy = AuthorizationPolicies.TreeAccessDictionary)]
    public class UnusedDictionaryItemsController : UmbracoCommunityCleanupApiControllerBase
    {
        private const int _maxTake = 500;
        private const int _maxIds = 500;
        private const string _zipContentType = "application/zip";

        private readonly IUnusedDictionaryItemsService _unusedDictionaryItemsService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
        private readonly IEnvironmentPermissionCheck _environmentPermissionCheck;

        public UnusedDictionaryItemsController(
            IUnusedDictionaryItemsService unusedDictionaryItemsService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
            IEnvironmentPermissionCheck environmentPermissionCheck)
        {
            _unusedDictionaryItemsService = unusedDictionaryItemsService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
            _environmentPermissionCheck = environmentPermissionCheck;
        }

        [HttpGet("unused-dictionary-items")]
        [ProducesResponseType<UnusedDictionaryItemsPageResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> GetUnusedDictionaryItems(
            [FromQuery] int skip = 0,
            [FromQuery] int take = 50,
            [FromQuery] string? key = null,
            [FromQuery] bool? hasItemsBelow = null,
            [FromQuery] bool? hasValue = null,
            [FromQuery] UnusedDictionaryItemsOrderBy orderBy = UnusedDictionaryItemsOrderBy.Key,
            [FromQuery] string? orderLanguage = null,
            [FromQuery] bool orderDescending = false)
        {
            bool isValidPage = skip >= 0 && take >= 1 && take <= _maxTake;
            if (isValidPage == false)
            {
                return BadRequest();
            }

            var filter = new UnusedDictionaryItemsFilterModel
            {
                Key = key,
                HasItemsBelow = hasItemsBelow,
                HasValue = hasValue
            };

            UnusedDictionaryItemsPageResponseModel? page = await _unusedDictionaryItemsService.GetPage(filter, orderBy, orderLanguage, orderDescending, skip, take);
            if (page == null)
            {
                return BadRequest();
            }

            page.IsDeleteForbidden = IsDeleteForbidden();

            return Ok(page);
        }

        [HttpPost("unused-dictionary-items/export")]
        [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> ExportUnusedDictionaryItems(ExportUnusedDictionaryItemsRequestModel request)
        {
            if (request.Ids.Count > _maxIds)
            {
                return BadRequest();
            }

            UnusedDictionaryItemsExportModel export = await _unusedDictionaryItemsService.Export(request.Ids);
            if (export.ItemCount == 0)
            {
                return NotFound();
            }

            string fileName = $"dictionary-items-{DateTime.UtcNow:yyyyMMdd-HHmmss}.zip";

            return File(export.Content, _zipContentType, fileName);
        }

        [HttpPost("unused-dictionary-items/delete")]
        [ProducesResponseType<DeleteUnusedDictionaryItemsResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public async Task<IActionResult> DeleteUnusedDictionaryItems(DeleteUnusedDictionaryItemsRequestModel request)
        {
            if (IsDeleteForbidden())
            {
                return StatusCode(StatusCodes.Status403Forbidden);
            }

            if (request.Ids.Count > _maxIds)
            {
                return BadRequest();
            }

            Guid? userKey = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser?.Key;
            if (userKey == null)
            {
                return Unauthorized();
            }

            List<DeleteUnusedDictionaryItemResultModel> results = await _unusedDictionaryItemsService.Delete(request.Ids, userKey.Value);

            var response = new DeleteUnusedDictionaryItemsResponseModel
            {
                Results = results
            };

            return Ok(response);
        }

        private bool IsDeleteForbidden()
        {
            return _environmentPermissionCheck.IsDenied(EnvironmentPermissionCheck.DeleteDictionaryItem);
        }
    }
}
