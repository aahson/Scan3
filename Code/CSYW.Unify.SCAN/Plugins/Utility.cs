using Microsoft.Xrm.Sdk;

namespace CSYW.Unify.SCAN.Plugins
{
    internal class Utility
    {
        public static EntityReference GetAttrEntityReferenceValue(Entity entity, string attributeName, EntityReference defaultValue = null)
        {
            return entity != null && attributeName != null && entity.Contains(attributeName) ? entity.GetAttributeValue<EntityReference>(attributeName) : defaultValue;
        }

    }
}
