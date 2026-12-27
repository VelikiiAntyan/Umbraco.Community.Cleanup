using Microsoft.Extensions.Logging;
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Core.Strings;
using Umbraco.Cms.Infrastructure.Migrations;

namespace Umbraco.Community.Cleanup.Migrations
{
    public class AddCleanupUserGroup : AsyncMigrationBase
    {
        private const string _userGroupName = "Cleanup";
        private const string _userGroupIcon = "icon-trash";

        private readonly IUserGroupService _userGroupService;
        private readonly IShortStringHelper _shortStringHelper;

        public AddCleanupUserGroup(
            IMigrationContext context,
            IUserGroupService userGroupService,
            IShortStringHelper shortStringHelper) : base(context)
        {
            _userGroupService = userGroupService;
            _shortStringHelper = shortStringHelper;
        }

        protected override async Task MigrateAsync()
        {
            IUserGroup? existingUserGroup = await _userGroupService.GetAsync(Constants.UserGroupAlias);
            if (existingUserGroup != null)
            {
                Logger.LogInformation("The user group {alias} already exists, skipping", Constants.UserGroupAlias);
                return;
            }

            var userGroup = new UserGroup(_shortStringHelper)
            {
                Alias = Constants.UserGroupAlias,
                Name = _userGroupName,
                Icon = _userGroupIcon
            };
            userGroup.AddAllowedSection(Constants.SectionAlias);

            Attempt<IUserGroup, UserGroupOperationStatus> result = await _userGroupService.CreateAsync(userGroup, Umbraco.Cms.Core.Constants.Security.SuperUserKey);
            if (result.Success == false)
            {
                throw new InvalidOperationException($"The user group {Constants.UserGroupAlias} was not created: {result.Status}");
            }
        }
    }
}
