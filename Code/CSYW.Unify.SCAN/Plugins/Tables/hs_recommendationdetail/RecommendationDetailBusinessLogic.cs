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

        public void UpdateParentRecommendation(EarlyBoundClasses.hs_recommendationdetail rdItem, Guid parentRec)
        {

            Entity pRecommendation = new Entity("hs_recommendation", parentRec);
            if (rdItem.Contains("hs_status"))
            {
                OptionSetValue newStatus = (OptionSetValue)(rdItem.GetAttributeValue<OptionSetValue>("hs_status"));
                pRecommendation["statuscode"] = new OptionSetValue(newStatus.Value);
            }       
            if (rdItem.Contains("hs_statusrationale"))
            {
                pRecommendation.Attributes.Add("hs_statusrationale", rdItem.Attributes["hs_statusrationale"]);
            }
            if (rdItem.Contains("hs_detail"))
            {
                pRecommendation.Attributes.Add("hs_details", rdItem.Attributes["hs_detail"]);
            }
            if (rdItem.Contains("hs_doeresponsible"))
            {
                pRecommendation.Attributes.Add("hs_doeresponsible", rdItem.Attributes["hs_doeresponsible"]);
            }
            if (rdItem.Contains("hs_qhealthresponsible"))
            {
                pRecommendation.Attributes.Add("hs_qhealthresponsible", rdItem.Attributes["hs_qhealthresponsible"]);
            }
            if (rdItem.Contains("hs_qpsresponsible"))
            {
                pRecommendation.Attributes.Add("hs_qpsresponsible", rdItem.Attributes["hs_qpsresponsible"]);
            }
            if (rdItem.Contains("hs_dcsywresponsible"))
            {
                pRecommendation.Attributes.Add("hs_dcsywresponsible", rdItem.Attributes["hs_dcsywresponsible"]);
            }
            if (rdItem.Contains("hs_timeframe"))
            {
                pRecommendation.Attributes.Add("hs_timeframe", rdItem.Attributes["hs_timeframe"]);
            }
            if (rdItem.Contains("hs_timeframedueby"))
            {
                pRecommendation.Attributes.Add("hs_timeframedueby", rdItem.Attributes["hs_timeframedueby"]);
            }
            svc.Update(pRecommendation);
        }

        public Guid CreateParentRecommendation(EarlyBoundClasses.hs_recommendationdetail rdItem)
        {

            EarlyBoundClasses.hs_Recommendation pRecommendation = new EarlyBoundClasses.hs_Recommendation();
            pRecommendation.hs_Details = rdItem.hs_Detail;
            pRecommendation.hs_OriginatingAgendaItem = rdItem.hs_AgendaItem;
            pRecommendation.hs_Case = rdItem.hs_Case;
            pRecommendation.hs_DCSYWResponsible = rdItem.hs_dcsywresponsible;
            pRecommendation.hs_QHealthResponsible = rdItem.hs_qhealthresponsible;
            pRecommendation.hs_QPSResponsible = rdItem.hs_qpsresponsible;
            pRecommendation.hs_DoEResponsible = rdItem.hs_doeresponsible;
            pRecommendation.hs_Timeframe = rdItem.hs_Timeframe;
            pRecommendation.hs_TimeframeDueBy = rdItem.hs_timeframedueby;

            Guid recId = svc.Create(pRecommendation);
            return recId;
                      
        }

        public string GetResponsibleAgenciesString(bool DOE, bool QPS, bool QH, bool DCSYW)
        {

            string responsibleAgencieslist = "";
            if (DCSYW){ 
                responsibleAgencieslist = responsibleAgencieslist + "DCSYW; "; 
            }
            if (QPS){ 
                responsibleAgencieslist = responsibleAgencieslist + "QPS; "; 
            }
            if (DOE){ 
                responsibleAgencieslist = responsibleAgencieslist + "DOE; "; 
            }
            if (QH){ 
                responsibleAgencieslist = responsibleAgencieslist + "QHealth; "; 
            }

            return responsibleAgencieslist;

            //     rdItem.Attributes.Add("hs_recommendation", new EntityReference("hs_recommendation", recId));
            //   rdItem.Attributes.Add("hs_responsibleagencies", responsibleAgencieslist);


        }
        public void UpdateRecommendationDetailsFields(EarlyBoundClasses.hs_recommendationdetail rdItem)
        {
            //Parent recommendation to be created when new (null)
            //For replication, don't create parent
            if (rdItem.hs_Recommendation == null)
            {
                rdItem.hs_Recommendation = new EntityReference("hs_recommendation", CreateParentRecommendation(rdItem));
                rdItem.hs_originatingagendaitem = rdItem.hs_AgendaItem;
            }
            rdItem.hs_ResponsibleAgencies = GetResponsibleAgenciesString((bool)rdItem.hs_doeresponsible, (bool)rdItem.hs_qpsresponsible, (bool)rdItem.hs_qhealthresponsible, (bool)rdItem.hs_dcsywresponsible);

        }

        public bool CheckAgencyResponsible(string agency, string agenciesList)
        {
            if (agenciesList==null)
            {
                return false;
            }
            else
            { 
                if (agenciesList.IndexOf(agency) > -1)
                    return true;
                else
                    return false;
            }
        
        }

        public void GenerateResponsibleAgencies(EarlyBoundClasses.hs_recommendationdetail rdItem, string currentResponsibleAgencies)
        {
            bool DOE = false, QPS = false, QH = false, DCSYW = false;
            DOE = rdItem.Contains("hs_doeresponsible") ? (bool)rdItem.hs_doeresponsible : CheckAgencyResponsible("DOE", currentResponsibleAgencies);
            QPS = rdItem.Contains("hs_qpsresponsible") ? (bool)rdItem.hs_qpsresponsible : CheckAgencyResponsible("QPS", currentResponsibleAgencies);
            QH = rdItem.Contains("hs_qhealthresponsible") ? (bool)rdItem.hs_qhealthresponsible : CheckAgencyResponsible("QHealth", currentResponsibleAgencies);
            DCSYW = rdItem.Contains("hs_dcsywresponsible") ? (bool)rdItem.hs_dcsywresponsible : CheckAgencyResponsible("DCSYW", currentResponsibleAgencies);
            rdItem.hs_ResponsibleAgencies = GetResponsibleAgenciesString(DOE, QPS, QH, DCSYW);


        }


    }
}