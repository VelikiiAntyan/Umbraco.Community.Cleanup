using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Web.Common.Authorization;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnusedMedia;
using Umbraco.Community.Cleanup.UnusedMedia.Models;

namespace Umbraco.Community.Cleanup.Controllers
{
    [ApiVersion("1.0")]
    [ApiExplorerSettings(GroupName = "Unused media")]
    [Authorize(Policy = AuthorizationPolicies.SectionAccessMedia)]
    public class UnusedMediaController : UmbracoCommunityCleanupApiControllerBase
    {
        private const int _maxTake = 500;
        private const int _maxIds = 500;
        private const int _maxUsesIds = 10000;

        private readonly IUnusedMediaService _unusedMediaService;
        private readonly IMediaUsageAnalysisService _mediaUsageAnalysisService;
        private readonly IMediaPermissionService _mediaPermissionService;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;

        public UnusedMediaController(
            IUnusedMediaService unusedMediaService,
            IMediaUsageAnalysisService mediaUsageAnalysisService,
            IMediaPermissionService mediaPermissionService,
            IAnalysisHistoryService analysisHistoryService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor)
        {
            _unusedMediaService = unusedMediaService;
            _mediaUsageAnalysisService = mediaUsageAnalysisService;
            _mediaPermissionService = mediaPermissionService;
            _analysisHistoryService = analysisHistoryService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        }

        [HttpGet("unused-media")]
        [ProducesResponseType<UnusedMediaPageResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult GetUnusedMedia(
            [FromQuery] int skip = 0,
            [FromQuery] int take = 50,
            [FromQuery] DateTimeOffset? addedFrom = null,
            [FromQuery] DateTimeOffset? addedTo = null,
            [FromQuery] int? addedById = null,
            [FromQuery] int? folderId = null,
            [FromQuery] string? fileType = null,
            [FromQuery] bool hideUsedOnlyByTrashedItems = true,
            [FromQuery] UnusedMediaOrderBy orderBy = UnusedMediaOrderBy.Name,
            [FromQuery] bool orderDescending = false)
        {
            bool isValidPage = skip >= 0 && take >= 1 && take <= _maxTake;
            if (isValidPage == false)
            {
                return BadRequest();
            }

            var filter = new UnusedMediaFilterModel
            {
                AddedFrom = addedFrom,
                AddedTo = addedTo,
                AddedById = addedById,
                FolderId = folderId,
                FileType = fileType,
                HideUsedOnlyByTrashedItems = hideUsedOnlyByTrashedItems
            };

            UnusedMediaPageResponseModel page = _unusedMediaService.GetPage(filter, orderBy, orderDescending, skip, take);

            return Ok(page);
        }

        [HttpGet("unused-media/filter-options")]
        [ProducesResponseType<UnusedMediaFilterOptionsResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetUnusedMediaFilterOptions(
            [FromQuery] DateTimeOffset? addedFrom = null,
            [FromQuery] DateTimeOffset? addedTo = null,
            [FromQuery] int? addedById = null,
            [FromQuery] int? folderId = null,
            [FromQuery] string? fileType = null,
            [FromQuery] bool hideUsedOnlyByTrashedItems = true)
        {
            var filter = new UnusedMediaFilterModel
            {
                AddedFrom = addedFrom,
                AddedTo = addedTo,
                AddedById = addedById,
                FolderId = folderId,
                FileType = fileType,
                HideUsedOnlyByTrashedItems = hideUsedOnlyByTrashedItems
            };

            UnusedMediaFilterOptionsResponseModel options = _unusedMediaService.GetFilterOptions(filter);

            return Ok(options);
        }

        [HttpGet("unused-media/analysis")]
        [ProducesResponseType<MediaUsageAnalysisResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetUnusedMediaAnalysis()
        {
            MediaUsageAnalysisResponseModel status = GetAnalysisStatus();

            return Ok(status);
        }

        [HttpPost("unused-media/analysis")]
        [ProducesResponseType<MediaUsageAnalysisResponseModel>(StatusCodes.Status200OK)]
        public IActionResult PostUnusedMediaAnalysis([FromQuery] string? timeZoneId = null)
        {
            _mediaUsageAnalysisService.Start(timeZoneId);

            MediaUsageAnalysisResponseModel status = GetAnalysisStatus();

            return Ok(status);
        }

        [HttpGet("unused-media/analysis/history")]
        [ProducesResponseType<AnalysisHistoryResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status403Forbidden)]
        public IActionResult GetUnusedMediaAnalysisHistory()
        {
            bool canSeeHistory = _unusedMediaService.CanSeeAllMedia();
            if (canSeeHistory == false)
            {
                return Forbid();
            }

            AnalysisHistoryResponseModel history = _analysisHistoryService.GetHistory(MediaUsageAnalysisService.AnalysisName);

            return Ok(history);
        }

        [HttpPost("unused-media/uses")]
        [ProducesResponseType<MediaUsesResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> PostUnusedMediaUses(MediaUsesRequestModel request, CancellationToken cancellationToken)
        {
            if (request.Ids.Count > _maxUsesIds)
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

            ISet<Guid> allowedIds = await _mediaPermissionService.FilterAuthorizedAccessAsync(user, ids);
            MediaUsesResponseModel uses = _unusedMediaService.GetUses(ids, allowedIds, cancellationToken);

            return Ok(uses);
        }

        [HttpPost("unused-media/delete")]
        [ProducesResponseType<DeleteUnusedMediaResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> DeleteUnusedMedia(DeleteUnusedMediaRequestModel request, CancellationToken cancellationToken)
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

            ISet<Guid> allowedIds = await _mediaPermissionService.FilterAuthorizedAccessAsync(user, ids);
            List<DeleteUnusedMediaResultModel> results = await _unusedMediaService.Delete(ids, allowedIds, user.Key, cancellationToken);

            var response = new DeleteUnusedMediaResponseModel
            {
                Results = results
            };

            return Ok(response);
        }

        private MediaUsageAnalysisResponseModel GetAnalysisStatus()
        {
            MediaUsageAnalysisResponseModel status = _mediaUsageAnalysisService.GetStatus();

            bool canSeeHistory = _unusedMediaService.CanSeeAllMedia();
            if (canSeeHistory)
            {
                status.History = _analysisHistoryService.GetState(MediaUsageAnalysisService.AnalysisName);
            }

            return status;
        }
    }
}
