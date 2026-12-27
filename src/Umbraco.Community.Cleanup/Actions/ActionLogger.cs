using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security;

namespace Umbraco.Community.Cleanup.Actions
{
    public interface IActionLogger
    {
        void LogResult(string tab, string action, int doneCount, int totalCount);
    }

    public class ActionLogger : IActionLogger
    {
        public const string Moved = "moved to the recycle bin";
        public const string Deleted = "deleted";

        private readonly IBackOfficeSecurityAccessor _backOfficeSecurityAccessor;
        private readonly ILogger<ActionLogger> _logger;

        public ActionLogger(IBackOfficeSecurityAccessor backOfficeSecurityAccessor, ILogger<ActionLogger> logger)
        {
            _backOfficeSecurityAccessor = backOfficeSecurityAccessor;
            _logger = logger;
        }

        public void LogResult(string tab, string action, int doneCount, int totalCount)
        {
            IUser? user = _backOfficeSecurityAccessor.BackOfficeSecurity?.CurrentUser;
            int notDoneCount = totalCount - doneCount;

            _logger.LogInformation(
                "Cleanup, tab {tab}: {doneCount} items {action}, {notDoneCount} items not, by the user {userName} ({userKey})",
                tab,
                doneCount,
                action,
                notDoneCount,
                user?.Name,
                user?.Key);
        }
    }
}
