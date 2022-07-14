using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;
using System.ServiceModel;

namespace CSYW.Unify.SCAN.Plugins.Tables.hs_recommendationdetail
{
    public class RecommendationDetailBusinessLogic
    {
        private IOrganizationService svc;
        private ITracingService tracer;
        private IPluginExecutionContext context;

        public RecommendationDetailBusinessLogic(IOrganizationService svc, ITracingService tracer, IPluginExecutionContext context)
        {
            this.svc = svc;
            this.tracer = tracer;
            this.context = context;
        }

        public void UpdateRecommendationStatus(EarlyBoundClasses.hs_recommendationdetail rdItem, Guid parentRec)
        {

            Entity pRecommendation = new Entity("hs_recommendation", parentRec);

            OptionSetValue newStatus = (OptionSetValue)(rdItem.GetAttributeValue<OptionSetValue>("hs_status"));
            pRecommendation["statuscode"] = new OptionSetValue(newStatus.Value);
            if (rdItem.Contains("hs_statusrationale"))
            {
                pRecommendation.Attributes.Add("hs_statusrationale", rdItem.Attributes["hs_statusrationale"]);
            }
            svc.Update(pRecommendation);
        }
    }
}