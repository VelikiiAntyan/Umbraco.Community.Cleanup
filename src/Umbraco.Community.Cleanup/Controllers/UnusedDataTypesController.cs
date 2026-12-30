using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Web.Common.Authorization;
using Umbraco.Community.Cleanup.Authorization;
using Umbraco.Community.Cleanup.UnusedDataTypes;
using Umbraco.Community.Cleanup.UnusedDataTypes.Models;

namespace Umbraco.Community.Cleanup.Controllers
{
    [ApiVersion("1.0")]
    [ApiExplorerSettings(GroupName = "Unused data types")]
    [Authorize(Policy = AuthorizationPolicies.TreeAccessDataTypes)]
    public class UnusedDataTypesController : UmbracoCommunityCleanupApiControllerBase
    {
        private const int _maxTake = 500;
        private const int _maxIdsPerRequest = 500;

        private readonly IUnusedDataTypesService _unusedDataTypesService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
        private readonly IEnvironmentPermissionCheck _environmentPermissionCheck;

        public UnusedDataTypesController(
            IUnusedDataTypesService unusedDataTypesService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor,
            IEnvironmentPermissionCheck environmentPermissionCheck)
        {
            _unusedDataTypesService = unusedDataTypesService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
            _environmentPermissionCheck = environmentPermissionCheck;
        }

        [HttpGet("unused-data-types")]
        [ProducesResponseType<UnusedDataTypesPageResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> GetUnusedDataTypes(
            [FromQuery] int skip = 0,
            [FromQuery] int take = 50,
            [FromQuery] string? editorAlias = null,
            [FromQuery] int? folderId = null,
            [FromQuery] int? creatorId = null,
            [FromQuery] DateTimeOffset? createdFrom = null,
            [FromQuery] DateTimeOffset? createdTo = null,
            [FromQuery] UnusedDataTypesOrderBy orderBy = UnusedDataTypesOrderBy.Name,
            [FromQuery] bool orderDescending = false)
        {
            bool isValidPage = skip >= 0 && take >= 1 && take <= _maxTake;
            if (isValidPage == false)
            {
                return BadRequest();
            }

            var filter = new UnusedDataTypesFilterModel
            {
                EditorAlias = editorAlias,
                FolderId = folderId,
                CreatorId = creatorId,
                CreatedFrom = createdFrom,
                CreatedTo = createdTo
            };

            UnusedDataTypesPageResponseModel page = await _unusedDataTypesService.GetPage(filter, orderBy, orderDescending, skip, take);
            page.IsDeleteForbidden = IsDeleteForbidden();

            return Ok(page);
        }

        [HttpGet("unused-data-types/filter-options")]
        [ProducesResponseType<UnusedDataTypesFilterOptionsResponseModel>(StatusCodes.Status200OK)]
        public async Task<IActionResult> GetUnusedDataTypesFilterOptions(
            [FromQuery] string? editorAlias = null,
            [FromQuery] int? folderId = null,
            [FromQuery] int? creatorId = null,
            [FromQuery] DateTimeOffset? createdFrom = null,
            [FromQuery] DateTimeOffset? createdTo = null)
        {
            var filter = new UnusedDataTypesFilterModel
            {
                EditorAlias = editorAlias,
                FolderId = folderId,
                CreatorId = creatorId,
                CreatedFrom = createdFrom,
                CreatedTo = createdTo
            };

            UnusedDataTypesFilterOptionsResponseModel options = await _unusedDataTypesService.GetFilterOptions(filter);

            return Ok(options);
        }

        [HttpPost("unused-data-types/delete")]
        [ProducesResponseType<DeleteUnusedDataTypesResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public async Task<IActionResult> DeleteUnusedDataTypes(DeleteUnusedDataTypesRequestModel request)
        {
            if (IsDeleteForbidden())
            {
                return StatusCode(StatusCodes.Status403Forbidden);
            }

            bool isValidRequest = request.Ids.Count >= 1 && request.Ids.Count <= _maxIdsPerRequest;
            if (isValidRequest == false)
            {
                return BadRequest();
            }

            Guid? userKey = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser?.Key;
            if (userKey == null)
            {
                return Unauthorized();
            }

            List<DeleteUnusedDataTypeResultModel> results = await _unusedDataTypesService.Delete(request.Ids, userKey.Value);

            var response = new DeleteUnusedDataTypesResponseModel
            {
                Results = results
            };

            return Ok(response);
        }

        private bool IsDeleteForbidden()
        {
            return _environmentPermissionCheck.IsDenied(EnvironmentPermissionCheck.DeleteDataType);
        }
    }
}
