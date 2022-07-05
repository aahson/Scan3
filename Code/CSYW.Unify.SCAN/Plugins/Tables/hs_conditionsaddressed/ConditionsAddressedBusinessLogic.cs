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
                var selectedConditions = DeserialiseJSON(target.hs_conditiontypes);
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
                            newCon.hs_Details = target.hs_Details;

                        svc.Create(newCon);
                    }                    
                }
            }
        }

        private List<Extensions.NtoNLookupJSON> DeserialiseJSON(string jsonString)
        {
            using (MemoryStream stream = new MemoryStream())
            {
                //initialize DataContractJsonSerializer object and pass NtoNLookupJSON class type to it
                DataContractJsonSerializer serializer = new DataContractJsonSerializer(typeof(Extensions.NtoNLookupJSON[]));

                //user stream writer to write JSON string data to memory stream
                StreamWriter writer = new StreamWriter(stream);
                writer.Write(jsonString);
                writer.Flush();

                stream.Position = 0;
                //get the Desrialized data
                var convertedJSON = (Extensions.NtoNLookupJSON[])serializer.ReadObject(stream);

                return convertedJSON.ToList();
            }
        }
    }
}
