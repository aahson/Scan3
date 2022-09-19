using Microsoft.Xrm.Sdk;
using System;
using System.ServiceModel;


namespace CSYW.Unify.SCAN.Plugins.Tables.hs_recommendationdetail
{
    public class GenerateResponsibleAgenciesPreUpdate : IPlugin
    {
        public void Execute(IServiceProvider serviceProvider)
        {
            // Obtain the execution context service from the service provider.
            var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));

            // Obtain the tracing service from the service provider.
            var tracingService = (ITracingService)serviceProvider.GetService(typeof(ITracingService));

            // Get the notification service from the service provider.
            var NotificationService = (IServiceEndpointNotificationService)serviceProvider.GetService(typeof(IServiceEndpointNotificationService));

            IOrganizationServiceFactory serviceFactory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));
            IOrganizationService svc = serviceFactory.CreateOrganizationService(context.UserId);

            try
            {
                //  if (context.Depth > 1)
                //    return;



                if (context.PreEntityImages.Contains("PreUpdateImage"))
                {
                    Entity target = (Entity)context.InputParameters["Target"];
                    Entity preImage = context.PreEntityImages["PreUpdateImage"];
                    string responsibleAgencies = preImage.GetAttributeValue<string>("hs_responsibleagencies");
                  
                    RecommendationDetailBusinessLogic RDBL = new RecommendationDetailBusinessLogic(svc, tracingService, context);
                    RDBL.GenerateResponsibleAgencies(target.ToEntity<EarlyBoundClasses.hs_recommendationdetail>(), responsibleAgencies);
                }
            }
            catch (FaultException<OrganizationServiceFault> ex)
            {
                throw new InvalidPluginExecutionException("An error occurred in GenerateResponsibleAgenciesPreUpdate." + ex.ToString(), ex);
            }
            catch (Exception ex)
            {
                tracingService.Trace("GenerateResponsibleAgenciesPreUpdate: {0}", ex.ToString());
                throw;
            }
        }
    }
}
