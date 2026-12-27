using Asp.Versioning;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Umbraco.Community.Cleanup.Settings;
using Umbraco.Community.Cleanup.Settings.Models;

namespace Umbraco.Community.Cleanup.Controllers
{
    [ApiVersion("1.0")]
    [ApiExplorerSettings(GroupName = "Settings")]
    public class SettingsController : UmbracoCommunityCleanupApiControllerBase
    {
        private readonly ICleanupSettingsService _cleanupSettingsService;

        public SettingsController(ICleanupSettingsService cleanupSettingsService)
        {
            _cleanupSettingsService = cleanupSettingsService;
        }

        [HttpGet("settings")]
        [ProducesResponseType<CleanupSettingsResponseModel>(StatusCodes.Status200OK)]
        public IActionResult GetSettings()
        {
            CleanupSettingsResponseModel settings = _cleanupSettingsService.GetSettings();

            return Ok(settings);
        }
    }
}
