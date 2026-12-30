using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Cms.Core.Security;
using Umbraco.Cms.Web.Common.Authorization;
using Umbraco.Community.Cleanup.Analysis;
using Umbraco.Community.Cleanup.Analysis.Models;
using Umbraco.Community.Cleanup.UnusedProperties;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.Controllers
{
    [ApiVersion("1.0")]
    [ApiExplorerSettings(GroupName = "Unused properties")]
    [Authorize(Policy = AuthorizationPolicies.SectionAccessSettings)]
    public class UnusedPropertiesController : UmbracoCommunityCleanupApiControllerBase
    {
        private const int _maxTake = 500;
        private const int _maxDeleteIds = 500;

        private readonly IUnusedPropertiesService _unusedPropertiesService;
        private readonly IUnusedPropertiesAnalysisService _unusedPropertiesAnalysisService;
        private readonly IUnusedPropertiesSiteCheck _unusedPropertiesSiteCheck;
        private readonly IAnalysisHistoryService _analysisHistoryService;
        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;

        public UnusedPropertiesController(
            IUnusedPropertiesService unusedPropertiesService,
            IUnusedPropertiesAnalysisService unusedPropertiesAnalysisService,
            IUnusedPropertiesSiteCheck unusedPropertiesSiteCheck,
            IAnalysisHistoryService analysisHistoryService,
            IBackOfficeSecurityAccessor backOfficeSecurityAccessor)
        {
            _unusedPropertiesService = unusedPropertiesService;
            _unusedPropertiesAnalysisService = unusedPropertiesAnalysisService;
            _unusedPropertiesSiteCheck = unusedPropertiesSiteCheck;
            _analysisHistoryService = analysisHistoryService;
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
        }

        [HttpGet("unused-properties")]
        [ProducesResponseType<UnusedPropertiesPageResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult GetUnusedProperties(
            [FromQuery] int skip = 0,
            [FromQuery] int take = 50,
            [FromQuery] UnusedPropertyKind? kind = null,
            [FromQuery] Guid? typeId = null,
            [FromQuery] string? editorAlias = null,
            [FromQuery] bool? hasValues = null,
            [FromQuery] bool hideCustomEditor = true,
            [FromQuery] UnusedPropertiesOrderBy orderBy = UnusedPropertiesOrderBy.Name,
            [FromQuery] bool orderDescending = false)
        {
            bool isValidPage = skip >= 0 && take >= 1 && take <= _maxTake;
            if (isValidPage == false)
            {
                return BadRequest();
            }

            var filter = new UnusedPropertiesFilterModel
            {
                Kind = kind,
                TypeId = typeId,
                EditorAlias = editorAlias,
                HasValues = hasValues,
                HideCustomEditor = hideCustomEditor
            };

            UnusedPropertiesPageResponseModel page = _unusedPropertiesService.GetPage(filter, orderBy, orderDescending, skip, take);

            return Ok(page);
        }

        [HttpGet("unused-properties/filter-options")]
        [ProducesResponseType<UnusedPropertiesFilterOptionsResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetUnusedPropertiesFilterOptions(
            [FromQuery] UnusedPropertyKind? kind = null,
            [FromQuery] Guid? typeId = null,
            [FromQuery] string? editorAlias = null,
            [FromQuery] bool? hasValues = null,
            [FromQuery] bool hideCustomEditor = true)
        {
            var filter = new UnusedPropertiesFilterModel
            {
                Kind = kind,
                TypeId = typeId,
                EditorAlias = editorAlias,
                HasValues = hasValues,
                HideCustomEditor = hideCustomEditor
            };

            UnusedPropertiesFilterOptionsResponseModel options = _unusedPropertiesService.GetFilterOptions(filter);

            return Ok(options);
        }

        [HttpGet("unused-properties/analysis")]
        [ProducesResponseType<UnusedPropertiesAnalysisResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetUnusedPropertiesAnalysis()
        {
            UnusedPropertiesAnalysisResponseModel status = GetAnalysisStatus();

            return Ok(status);
        }

        [HttpPost("unused-properties/analysis")]
        [ProducesResponseType<UnusedPropertiesAnalysisResponseModel>(StatusCodes.Status200OK)]
        public IActionResult PostUnusedPropertiesAnalysis()
        {
            _unusedPropertiesAnalysisService.Start();

            UnusedPropertiesAnalysisResponseModel status = GetAnalysisStatus();

            return Ok(status);
        }

        [HttpGet("unused-properties/analysis/history")]
        [ProducesResponseType<AnalysisHistoryResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetUnusedPropertiesAnalysisHistory()
        {
            AnalysisHistoryResponseModel history = _analysisHistoryService.GetHistory(UnusedPropertiesAnalysisService.AnalysisName);

            return Ok(history);
        }

        [HttpPost("unused-properties/uses")]
        [ProducesResponseType<UnusedPropertyUsesResponseModel>(StatusCodes.Status200OK)]
        public IActionResult PostUnusedPropertiesUses(UnusedPropertyUsesRequestModel request, CancellationToken cancellationToken)
        {
            UnusedPropertyUsesResponseModel uses = _unusedPropertiesService.GetUses(request.Ids, cancellationToken);

            return Ok(uses);
        }

        [HttpPost("unused-properties/delete")]
        [ProducesResponseType<DeleteUnusedPropertiesResponseModel>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> DeleteUnusedProperties(DeleteUnusedPropertiesRequestModel request)
        {
            bool hasTooManyIds = request.Ids.Count > _maxDeleteIds;
            if (hasTooManyIds || _unusedPropertiesSiteCheck.HasInMemoryModels())
            {
                return BadRequest();
            }

            Guid? userKey = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser?.Key;
            if (userKey == null)
            {
                return Unauthorized();
            }

            List<DeleteUnusedPropertyResultModel> results = await _unusedPropertiesService.Delete(request.Ids, userKey.Value);

            var response = new DeleteUnusedPropertiesResponseModel
            {
                Results = results
            };

            return Ok(response);
        }

        private UnusedPropertiesAnalysisResponseModel GetAnalysisStatus()
        {
            UnusedPropertiesAnalysisResponseModel status = _unusedPropertiesAnalysisService.GetStatus();
            status.HasInMemoryModels = _unusedPropertiesSiteCheck.HasInMemoryModels();
            status.HasSourceCodeModels = _unusedPropertiesSiteCheck.HasSourceCodeModels();
            status.IsDeliveryApiEnabled = _unusedPropertiesSiteCheck.IsDeliveryApiEnabled();
            status.ForbiddenKinds = _unusedPropertiesService.GetForbiddenKinds();
            status.History = _analysisHistoryService.GetState(UnusedPropertiesAnalysisService.AnalysisName);

            return status;
        }
    }
}
