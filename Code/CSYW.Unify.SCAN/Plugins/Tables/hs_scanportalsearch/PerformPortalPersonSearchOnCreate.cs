using System;
using Microsoft.Xrm.Sdk;
using System.ServiceModel;


namespace CSYW.Unify.SCAN.Plugins.Tables.hs_scanportalsearch
{
    public class PerformPortalPersonSearchOnCreate : IPlugin
    {
        public void Execute(IServiceProvider serviceProvider)
        {
            // Obtain the execution context service from the service provider.
            var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));

            // Obtain the tracing service from the service provider.
            var tracingService = (ITracingService)serviceProvider.GetService(typeof(ITracingService));

            IOrganizationServiceFactory serviceFactory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));
            IOrganizationService svc = serviceFactory.CreateOrganizationService(context.UserId);

            try
            {
               
                /* 
                 * Option 1 - Use CRUD
                 */
                
                  if(context.Depth > 1)
                  {
                      return;
                  }
                  Entity target = context.InputParameters["Target"] as Entity;
                  PersonSearchBusinessLogic PSBL = new PersonSearchBusinessLogic(svc, tracingService);
                  PSBL.InitializeSearchRecord(target.ToEntity<EarlyBoundClasses.Hs_ScanPortalSearch>());
                 

                /*
                 * Option 2 - Using API
                 */
                /*
                if (context.InputParameters.Contains("hs_fname"))
                {
                    string user = "test user";
                    string filters = (string)context.InputParameters["hs_fname"];
                    string response = "";
                   // if (context.InputParameters.Contains("SearchUser"))
                    {
                       // string user = (string)context.InputParameters["SearchUser"];
                        PersonSearchBusinessLogic PSBL = new PersonSearchBusinessLogic(svc, tracingService);
                        response = PSBL.APIRetrieveRecords(filters, user);
                    }
                    context.OutputParameters["hs_SearchResponse"] = response;
                }
                
                
                */





                /*   if (context.InputParameters.Contains("Target"))
                   {
                       Entity target = context.InputParameters["Target"] as Entity;
                       ContactBusinessLogic CBL = new ContactBusinessLogic(svc, tracingService);
                     //  ABL.AddRecommendationsFromCase(target.ToEntity<EarlyBoundClasses.hs_agendaitem>());
                   }*/
            }
            catch (FaultException<OrganizationServiceFault> ex)
            {
                throw new InvalidPluginExecutionException("An error occurred in PerformPortalPersonSearchOnCreate." + ex.ToString(), ex);
            }
            catch (Exception ex)
            {
                tracingService.Trace("PerformPortalPersonSearchOnCreate: {0}", ex.ToString());
                throw;
            }
        }
    }
}
