using Microsoft.Xrm.Sdk;
using System;
using System.ServiceModel;


namespace CSYW.Unify.SCAN.Plugins.Tables.hs_recommendationdetail
{
    public class SetRecommendationStatusOnUpdate : IPlugin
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
                if (context.Depth > 1)
                    return;

                if (context.PreEntityImages.Contains("RDPreSaveImage"))
                {
                    Entity target = (Entity)context.InputParameters["Target"];
                    Entity preImage = context.PreEntityImages["RDPreSaveImage"];
                    EntityReference parentRecommendation = preImage.GetAttributeValue<EntityReference>("hs_recommendation");
                    RecommendationDetailBusinessLogic RDBL = new RecommendationDetailBusinessLogic(svc, tracingService, context);
                    RDBL.UpdateRecommendationStatus(target.ToEntity<EarlyBoundClasses.hs_recommendationdetail>(), parentRecommendation.Id);
                }
            }
            catch (FaultException<OrganizationServiceFault> ex)
            {
                throw new InvalidPluginExecutionException("An error occurred in SetRecommendationStatusOnUpdate." + ex.ToString(), ex);
            }
            catch (Exception ex)
            {
                tracingService.Trace("SetRecommendationStatusOnUpdate: {0}", ex.ToString());
                throw;
            }
        }
    }
}
