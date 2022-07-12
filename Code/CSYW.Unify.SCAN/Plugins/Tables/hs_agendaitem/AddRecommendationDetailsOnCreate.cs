using System;
using System.ComponentModel;
using System.Linq;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using CSYW.Unify.SCAN.Plugins.Extensions;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;

namespace CSYW.Unify.SCAN.Plugins.Tables.hs_agendaitem
{
    public class AddRecommendationDetailsOnCreate :IPlugin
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

      
            
            if (context.InputParameters.Contains("Target"))
            {
                Entity target = context.InputParameters["Target"] as Entity;

                AgendaItemBusinessLogic ABL = new AgendaItemBusinessLogic(svc, tracingService);
                ABL.AddRecommendationsFromCase(target.ToEntity<EarlyBoundClasses.hs_agendaitem>());
            }
          


        }
    }
}
