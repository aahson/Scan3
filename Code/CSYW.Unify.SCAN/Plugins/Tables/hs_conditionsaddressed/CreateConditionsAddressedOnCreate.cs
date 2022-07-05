using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CSYW.Unify.SCAN.Plugins.Tables.hs_conditionsaddressed
{
    public class CreateConditionsAddressedOnCreate: IPlugin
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

            //If context depth is more than exit to avoid infinte loop
            if (context.Depth > 1)
                return;
                        
            Entity target = context.InputParameters["Target"] as Entity;
            ConditionsAddressedBusinessLogic CABL = new ConditionsAddressedBusinessLogic(svc, tracingService);
            CABL.CreateConditionsAddressed(target.ToEntity<EarlyBoundClasses.hs_ConditionsAddressed>());
        }
    }
}
