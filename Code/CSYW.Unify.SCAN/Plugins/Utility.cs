using System.Linq;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;

namespace CSYW.Unify.SCAN.Plugins
{
    internal class Utility
    {
        /// <summary>
        /// Get the hs_parameter record with the specified name.
        /// </summary>
        /// <param name="parameterName">The hs_name value to match on.</param>
        /// <param name="hs_value">The hs_value value</param>
        /// <param name="hs_key">The hs_key value</param>
        /// <param name="hs_text">The hs_text value</param>
        /// <returns></returns>
        public static bool GetParameter(IOrganizationService service,
            string parameterName,
            out string hs_value,
            out string hs_key,
            out string hs_text)
        {
            hs_value = null;
            hs_key = null;
            hs_text = null;

            if (string.IsNullOrWhiteSpace(parameterName)) return false;

            // Read the hs_parameter record.
            var query = new QueryExpression("hs_parameter");
            query.Criteria.AddCondition("hs_name", ConditionOperator.Equal, parameterName);
            query.ColumnSet = new ColumnSet("hs_value", "hs_key", "hs_text");
            var parameterEnts = service.RetrieveMultiple(query);
            if (parameterEnts.Entities.Count == 0) return false;

            var parameterEnt = parameterEnts.Entities[0].Attributes;
            hs_value = parameterEnt.Contains("hs_value") ? parameterEnt["hs_value"] as string : null;
            hs_key = parameterEnt.Contains("hs_key") ? parameterEnt["hs_key"] as string : null;
            hs_text = parameterEnt.Contains("hs_text") ? parameterEnt["hs_text"] as string : null;

            return true;
        }

        /// <summary>
        /// Helper method to get the string value from a D365 entity attribute. 
        /// </summary>
        /// <param name="entity">The D365 entity object</param>
        /// <param name="attributeName">The namne of the D365 attribute</param>
        /// <param name="defaultValue">The default value to use if the attribute does not existing. Default is null</param>
        /// <returns>The string value of the attribute. If the attribute does not exists then returns defaultValue</returns>
        public static string GetAttrStringValue(Entity entity, string attributeName, string defaultValue = null)
        {
            return entity != null && attributeName != null && entity.Contains(attributeName) ? entity.GetAttributeValue<string>(attributeName) : defaultValue;
        }

        public static EntityReference GetAttrEntityReferenceValue(Entity entity, string attributeName, EntityReference defaultValue = null)
        {
            return entity != null && attributeName != null && entity.Contains(attributeName) ? entity.GetAttributeValue<EntityReference>(attributeName) : defaultValue;
        }

        public static Entity GetReferenceDataByName(IOrganizationService organizationService, string entityName, string name)
        {
            var query = new QueryExpression(entityName);
            query.Criteria.AddCondition("hs_name", ConditionOperator.Equal, name);

            var foundReferenceEntities = organizationService.RetrieveMultiple(query);

            return foundReferenceEntities.Entities.Count == 0 ? null : foundReferenceEntities.Entities.FirstOrDefault();
        }

    }
}
