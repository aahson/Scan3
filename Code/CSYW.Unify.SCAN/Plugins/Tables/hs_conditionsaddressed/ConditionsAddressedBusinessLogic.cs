using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;
using System.IO;
using System.Runtime.Serialization.Json;

namespace CSYW.Unify.SCAN.Plugins.Tables.hs_conditionsaddressed
{
    public class ConditionsAddressedBusinessLogic
    {
        private IOrganizationService svc;
        private ITracingService tracer;

        public ConditionsAddressedBusinessLogic(IOrganizationService svc, ITracingService tracer)
        {
            this.svc = svc;
            this.tracer = tracer;
        }

        public void CreateConditionsAddressed(EarlyBoundClasses.hs_ConditionsAddressed target)
        {
            if (target.hs_conditiontypes != null)
            {
                //Storing other detials to a variable as first condition is not other we are setting other detials to empty 
                var otherConditionDetails = target.hs_Details;
                
                var selectedConditions = Extensions.EntityExtensions.Deserialize<Extensions.NtoNLookupJSON>(target.hs_conditiontypes);
                foreach (var condition in selectedConditions)
                {
                    //Update target for 1st item and create new record for subsquent
                    if (selectedConditions.First() == condition)
                    {
                        target.hs_ConditionType = new EntityReference(condition._etn, Guid.Parse(condition._id));
                        if(!condition._name.Contains("Other"))
                            target.hs_Details = string.Empty;
                        svc.Update(target);
                    }
                    else {
                        hs_ConditionsAddressed newCon = new hs_ConditionsAddressed();
                        newCon.hs_AgendaItem = target.hs_AgendaItem;
                        newCon.hs_ConditionType = new EntityReference(condition._etn, Guid.Parse(condition._id));
                        if (condition._name.Contains("Other"))
                            newCon.hs_Details = otherConditionDetails;

                        svc.Create(newCon);
                    }                    
                }
            }
        }
    }
}
