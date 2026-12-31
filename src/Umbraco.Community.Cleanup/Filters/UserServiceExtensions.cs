using Umbraco.Cms.Core.Models.Membership;
using Umbraco.Cms.Core.Services;
using Umbraco.Community.Cleanup.Filters.Models;

namespace Umbraco.Community.Cleanup.Filters
{
    public static class UserServiceExtensions
    {
        public static Dictionary<int, IUser> GetUsers(this IUserService userService, IEnumerable<int> userIds)
        {
            int[] ids = userIds
                .Distinct()
                .ToArray();

            var users = new Dictionary<int, IUser>();
            if (ids.Length == 0)
            {
                return users;
            }

            IEnumerable<IUser> foundUsers = userService.GetUsersById(ids);
            foreach (IUser user in foundUsers)
            {
                users[user.Id] = user;
            }

            return users;
        }

        public static List<UserOptionResponseModel> GetUserOptions(this IUserService userService, Dictionary<int, int> countsByUserId)
        {
            Dictionary<int, IUser> users = userService.GetUsers(countsByUserId.Keys);

            var options = new List<UserOptionResponseModel>();
            foreach ((int userId, int count) in countsByUserId)
            {
                IUser? user = users.GetValueOrDefault(userId);
                var option = new UserOptionResponseModel
                {
                    Id = userId,
                    Name = user?.Name ?? user?.Username ?? userId.ToString(),
                    Email = user?.Email,
                    Count = count
                };

                options.Add(option);
            }

            List<UserOptionResponseModel> sortedOptions = options
                .OrderByDescending(x => x.Count)
                .ThenBy(x => x.Name, StringComparer.OrdinalIgnoreCase)
                .ThenBy(x => x.Email, StringComparer.OrdinalIgnoreCase)
                .ToList();

            return sortedOptions;
        }
    }
}
