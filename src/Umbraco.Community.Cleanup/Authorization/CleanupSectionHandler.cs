using Microsoft.AspNetCore.Authorization;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Security.Authorization;

namespace Umbraco.Community.Cleanup.Authorization
{
    public class CleanupSectionHandler : AuthorizationHandler<CleanupSectionRequirement>
    {
        private readonly IAuthorizationHelper _authorizationHelper;

        public CleanupSectionHandler(IAuthorizationHelper authorizationHelper)
        {
            _authorizationHelper = authorizationHelper;
        }

        protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, CleanupSectionRequirement requirement)
        {
            bool isUser = _authorizationHelper.TryGetUmbracoUser(context.User, out IUser? user);
            if (isUser == false || user == null)
            {
                return Task.CompletedTask;
            }

            bool hasSection = user.AllowedSections.Contains(Constants.SectionAlias);
            if (hasSection)
            {
                context.Succeed(requirement);
            }

            return Task.CompletedTask;
        }
    }
}
