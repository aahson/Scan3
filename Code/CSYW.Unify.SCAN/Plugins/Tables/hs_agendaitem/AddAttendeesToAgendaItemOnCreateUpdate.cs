using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Plugins.Tables.hs_agendaitem
{
    public class AddAttendeesToAgendaItemOnCreateUpdate:IPlugin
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

            //if (!context.PreEntityImages.Contains("PreImage"))
            //{
            //    tracingService.Trace("PreImage is required to execute this plugin");
            //    return;
            //}
            //Entity preImage = (Entity)context.PreEntityImages["PreImage"];
            Entity target = context.InputParameters["Target"] as Entity;
            AgendaItemBusinessLogic AIBL = new AgendaItemBusinessLogic(svc, tracingService);
            AIBL.AddAttendees(target.ToEntity<CSYW.Unify.SCAN.EarlyBoundClasses.hs_agendaitem>(), context.MessageName);
            
        }
    }
}
