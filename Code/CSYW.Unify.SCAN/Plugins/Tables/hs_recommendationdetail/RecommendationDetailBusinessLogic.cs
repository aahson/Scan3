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

        public void UpdateRecommendationStatus(Entity target)
        {
            if (context.Depth < 2)//TODO Remove this
            {
                Entity recommendationDetail = svc.Retrieve("hs_recommendationdetail",
                                                            target.Id, new ColumnSet("hs_recommendation", "hs_status","hs_statusrationale"));
                EntityReference parentRecommendation = (EntityReference)recommendationDetail.Attributes["hs_recommendation"];

                Entity pRecommendation = svc.Retrieve("hs_recommendation", parentRecommendation.Id, new ColumnSet("statuscode"));
                int newStatus = ((OptionSetValue)recommendationDetail.Attributes["hs_status"]).Value;
                pRecommendation["statuscode"] = new OptionSetValue(newStatus);
                if (recommendationDetail.Attributes.Contains("hs_statusrationale"))
                {
                    pRecommendation.Attributes.Add("hs_statusrationale", recommendationDetail.Attributes["hs_statusrationale"]);
                }
                svc.Update(pRecommendation);

            }
        }
    }
}