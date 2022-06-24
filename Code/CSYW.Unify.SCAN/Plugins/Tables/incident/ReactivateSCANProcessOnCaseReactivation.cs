using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CSYW.Unify.SCAN.Plugins.Tables.incident
{
    public class ReactivateSCANProcessOnCaseReactivation : IPlugin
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


            if (context.InputParameters.Contains("EntityMoniker") &&
                 context.InputParameters["EntityMoniker"] is EntityReference)
            {
                var incidentEntityRef = (EntityReference)context.InputParameters["EntityMoniker"];

                CaseBusinessLogic CBL = new CaseBusinessLogic(svc, tracingService, context);
                CBL.EnableWorkflow(incidentEntityRef);
            }



        }
    }
}
