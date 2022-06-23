using Microsoft.Xrm.Sdk;

namespace CSYW.Unify.SCAN.Plugins.Extensions
{
    public static class EntityExtensions
    {
        private const string ActivityIdKey = "activityid";
        private const string CreatedOnKey = "createdon";
        private const string UpdatedOnKey = "updatedon";

        public static T Clone<T>(this T entity) where T : Entity
        {
            var clone = new Entity(entity.LogicalName);

            foreach (var attr in entity.Attributes)
            {
                if (attr.Key.ToLower() == entity.LogicalName.ToLower() + "id" || 
                    attr.Key.ToLower() == ActivityIdKey || 
                    attr.Key.ToLower() == CreatedOnKey ||
                    attr.Key.ToLower() == UpdatedOnKey)
                {
                    continue;
                }

                clone[attr.Key] = attr.Value;
            }

            return clone.ToEntity<T>();
        }
    }
}
