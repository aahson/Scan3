using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;
using System.ServiceModel;

namespace CSYW.Unify.SCAN.Plugins.Tables.incident
{
    public class CaseBusinessLogic
    {
        private IOrganizationService svc;
        private ITracingService tracer;
        private IPluginExecutionContext context;

        public CaseBusinessLogic(IOrganizationService svc, ITracingService tracer, IPluginExecutionContext context)
        {
            this.svc = svc;
            this.tracer = tracer;
            this.context = context;
        }

        public void EnableWorkflow(EntityReference incidentEntityRef)
        {
            tracer.Trace("Plugin execution started for case: " + incidentEntityRef.Id.ToString());

            Entity incident = svc.Retrieve(incidentEntityRef.LogicalName, incidentEntityRef.Id, new ColumnSet("incidentid", "hs_completecase", "hs_closecase", "hs_casescope"));
            var casescope = (OptionSetValue)incident["hs_casescope"];
            var state = (OptionSetValue)context.InputParameters["State"];
            var status = (OptionSetValue)context.InputParameters["Status"];

            if (state.Value == 0 && status.Value == 2 && casescope.Value == 717710000)
            {
                try
                {
                    QueryExpression query = new QueryExpression
                    {
                        EntityName = "new_bpf_5a92a9fed9a149a6bf7c478f2ce21854",
                        ColumnSet = new ColumnSet("businessprocessflowinstanceid"),
                        Criteria = new FilterExpression
                        {
                            Conditions =
                            {
                                new ConditionExpression
                                {
                                    AttributeName = "bpf_incidentid",
                                    Operator = ConditionOperator.Equal,
                                    Values = { incidentEntityRef.Id }
                                }
                            }
                        }
                    };
                    EntityCollection BPF = svc.RetrieveMultiple(query);

                    Guid processid = (Guid)BPF.Entities[0].GetAttributeValue<Guid>("businessprocessflowinstanceid");

                    Entity process = svc.Retrieve("new_bpf_5a92a9fed9a149a6bf7c478f2ce21854", processid, new ColumnSet("statuscode", "statecode"));
                    process["statecode"] = new OptionSetValue(0);
                    process["statuscode"] = new OptionSetValue(1);
                    svc.Update(process);
                    tracer.Trace("SCAN Process flow activated for " + incidentEntityRef.Id.ToString());


                }

                catch (FaultException<OrganizationServiceFault> ex)
                {
                    throw new InvalidPluginExecutionException("An error occurred in ReactivateSCANProcessOnCaseReactivation." + ex.ToString(), ex);
                }

                catch (Exception ex)
                {
                    tracer.Trace("ReactivateSCANProcessOnCaseReactivation: {0}", ex.ToString());
                    throw;
                }
            }
        }

    }
}