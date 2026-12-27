using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Actions;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Web.Common.Authorization;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnpublishedPages;
using Umbraco.Community.Cleanup.UnpublishedPages.Models;

namespace Umbraco.Community.Cleanup.Controllers
{
    [ApiVersion("1.0")]
    [ApiExplorerSettings(GroupName = "Unpublished pages")]
    [Authorize(Policy = AuthorizationPolicies.SectionAccessContent)]
    public class UnpublishedPagesController : UmbracoCommunityCleanupApiControllerBase
    {
        private const int _maxTake = 500;
        private const int _maxIds = 500;

        private readonly IUnpublishedPagesService _unpublishedPagesService;
        private readonly IPageLinkAnalysisService _pageLinkAnalysisService;
        private readonly IContentPermissionService _contentPermissionService;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;

        public UnpublishedPagesController(
            IUnpublishedPagesService unpublishedPagesService,
            IPageLinkAnalysisService pageLinkAnalysisService,
            IContentPermissionService contentPermissionService,
            IAnalysisHistoryService analysisHistoryService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor)
        {
            _unpublishedPagesService = unpublishedPagesService;
            _pageLinkAnalysisService = pageLinkAnalysisService;
            _contentPermissionService = contentPermissionService;
            _analysisHistoryService = analysisHistoryService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        }

        [HttpGet("unpublished-pages")]
        [ProducesResponseType<UnpublishedPagesPageResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult GetUnpublishedPages(
            [FromQuery] int skip = 0,
            [FromQuery] int take = 50,
            [FromQuery] int? rootPageId = null,
            [FromQuery] int? documentTypeId = null,
            [FromQuery] UnpublishedPageState? state = null,
            [FromQuery] int? creatorId = null,
            [FromQuery] DateTimeOffset? lastEditedFrom = null,
            [FromQuery] DateTimeOffset? lastEditedTo = null,
            [FromQuery] bool hidePagesWithPublishedPagesBelow = true,
            [FromQuery] UnpublishedPagesOrderBy orderBy = UnpublishedPagesOrderBy.Name,
            [FromQuery] bool orderDescending = false)
        {
            bool isValidPage = skip >= 0 && take >= 1 && take <= _maxTake;
            if (isValidPage == false)
            {
                return BadRequest();
            }

            var filter = new UnpublishedPagesFilterModel
            {
                RootPageId = rootPageId,
                DocumentTypeId = documentTypeId,
                State = state,
                CreatorId = creatorId,
                LastEditedFrom = lastEditedFrom,
                LastEditedTo = lastEditedTo,
                HidePagesWithPublishedPagesBelow = hidePagesWithPublishedPagesBelow
            };

            UnpublishedPagesPageResponseModel page = _unpublishedPagesService.GetPage(filter, orderBy, orderDescending, skip, take);

            return Ok(page);
        }

        [HttpGet("unpublished-pages/filter-options")]
        [ProducesResponseType<UnpublishedPagesFilterOptionsResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetUnpublishedPagesFilterOptions(
            [FromQuery] int? rootPageId = null,
            [FromQuery] int? documentTypeId = null,
            [FromQuery] UnpublishedPageState? state = null,
            [FromQuery] int? creatorId = null,
            [FromQuery] DateTimeOffset? lastEditedFrom = null,
            [FromQuery] DateTimeOffset? lastEditedTo = null,
            [FromQuery] bool hidePagesWithPublishedPagesBelow = true)
        {
            var filter = new UnpublishedPagesFilterModel
            {
                RootPageId = rootPageId,
                DocumentTypeId = documentTypeId,
                State = state,
                CreatorId = creatorId,
                LastEditedFrom = lastEditedFrom,
                LastEditedTo = lastEditedTo,
                HidePagesWithPublishedPagesBelow = hidePagesWithPublishedPagesBelow
            };

            UnpublishedPagesFilterOptionsResponseModel options = _unpublishedPagesService.GetFilterOptions(filter);

            return Ok(options);
        }

        [HttpGet("unpublished-pages/analysis")]
        [ProducesResponseType<PageLinkAnalysisResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetUnpublishedPagesAnalysis()
        {
            PageLinkAnalysisResponseModel status = GetAnalysisStatus();

            return Ok(status);
        }

        [HttpPost("unpublished-pages/analysis")]
        [ProducesResponseType<PageLinkAnalysisResponseModel>(StatusCodes.Status200OK)]
        public IActionResult PostUnpublishedPagesAnalysis([FromQuery] string? timeZoneId = null)
        {
            _pageLinkAnalysisService.Start(timeZoneId);

            PageLinkAnalysisResponseModel status = GetAnalysisStatus();

            return Ok(status);
        }

        [HttpGet("unpublished-pages/analysis/history")]
        [ProducesResponseType<AnalysisHistoryResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public IActionResult GetUnpublishedPagesAnalysisHistory()
        {
            bool canSeeHistory = _unpublishedPagesService.CanSeeAllPages();
            if (canSeeHistory == false)
            {
                return Forbid();
            }

            AnalysisHistoryResponseModel history = _analysisHistoryService.GetHistory(PageLinkAnalysisService.AnalysisName);

            return Ok(history);
        }

        [HttpPost("unpublished-pages/uses")]
        [ProducesResponseType<UnpublishedPageUsesResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> PostUnpublishedPagesUses(UnpublishedPageUsesRequestModel request, CancellationToken cancellationToken)
        {
            if (request.Ids.Count > _maxIds)
            {
                return BadRequest();
            }

            IUser? user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;
            if (user == null)
            {
                return Unauthorized();
            }

            List<Guid> ids = request.Ids
                .Distinct()
                .ToList();

            var browsePermissions = new HashSet<string> { ActionBrowse.ActionLetter };
            ISet<Guid> visibleIds = await _contentPermissionService.FilterAuthorizedAccessAsync(user, ids, browsePermissions);

            var deletePermissions = new HashSet<string> { ActionDelete.ActionLetter };
            ISet<Guid> allowedIds = await _contentPermissionService.FilterAuthorizedAccessAsync(user, visibleIds, deletePermissions);

            UnpublishedPageUsesResponseModel uses = _unpublishedPagesService.GetUses(visibleIds, allowedIds, cancellationToken);

            return Ok(uses);
        }

        [HttpPost("unpublished-pages/delete")]
        [ProducesResponseType<DeleteUnpublishedPagesResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> DeleteUnpublishedPages(DeleteUnpublishedPagesRequestModel request, CancellationToken cancellationToken)
        {
            if (request.Ids.Count > _maxIds)
            {
                return BadRequest();
            }

            IUser? user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;
            if (user == null)
            {
                return Unauthorized();
            }

            List<Guid> ids = request.Ids
                .Distinct()
                .ToList();

            var permissions = new HashSet<string> { ActionDelete.ActionLetter };
            ISet<Guid> allowedIds = await _contentPermissionService.FilterAuthorizedAccessAsync(user, ids, permissions);

            List<DeleteUnpublishedPageResultModel> results = await _unpublishedPagesService.Delete(ids, allowedIds, user.Key, cancellationToken);

            var response = new DeleteUnpublishedPagesResponseModel
            {
                Results = results
            };

            return Ok(response);
        }

        private PageLinkAnalysisResponseModel GetAnalysisStatus()
        {
            PageLinkAnalysisResponseModel status = _pageLinkAnalysisService.GetStatus();

            bool canSeeHistory = _unpublishedPagesService.CanSeeAllPages();
            if (canSeeHistory)
            {
                status.History = _analysisHistoryService.GetState(PageLinkAnalysisService.AnalysisName);
            }

            return status;
        }
    }
}
