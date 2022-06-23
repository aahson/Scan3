using System;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using CSYW.Unify.SCAN.Plugins.Extensions;
using Microsoft.Xrm.Sdk;

namespace CSYW.Unify.SCAN.Plugins.Tables.incident
{
    /// <summary>
    /// This plugin has the following plugin steps:
    ///     PluginStepName              PrimaryObjectType       PrimaryObjectTypeName           Message	            ExecutionStage      FilteringAttributes                                 ExecutionOrder
    ///     ... Create of incident      incident                Case                            Create              Post-operation
    /// </summary>
    public class CreateSubjectChildToReferralOnCreate : IPlugin
    {
        private const int INITIAL_CREATE = 1;

        /// <summary>
        /// Creates a shell case encapsulating the original Subject Child within an existing Referral
        /// </summary>
        /// <param name="serviceProvider">service provider context for the plugin</param>
        public void Execute(IServiceProvider serviceProvider)
        {
            var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));

            if (context.Depth > INITIAL_CREATE) return;

            var tracingService = (ITracingService)serviceProvider.GetService(typeof(ITracingService));
            var serviceFactory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));
            var service = serviceFactory.CreateOrganizationService(context.UserId);

            tracingService.Trace($"Executing Plugin '{nameof(CreateSubjectChildToReferralOnCreate)}'");
            
            var target = context.InputParameters["Target"] as Entity;

            if (target?.Attributes == null) return;

            foreach (var kvp in target.Attributes)
            {   
                tracingService.Trace($"Key: {kvp.Key}, Value: {kvp.Value}");
            }

            var clone = target.Clone();
            var clonedIncident = clone.ToEntity<Incident>();
            clonedIncident.TicketNumber = null;
            clonedIncident.hs_CaseScope = hs_CaseScope.Subject;
            clonedIncident.hs_ExistingReferral = target.ToEntityReference();
            clonedIncident.hs_ReferralCriteria = null;
            clonedIncident.hs_SubjectChildExists = false;
            clonedIncident.ParentCaseId = target.ToEntityReference();
            clonedIncident.RouteCase = false;
            clonedIncident.Title = $"{clonedIncident.hs_SubjectFullName} - Subject Child - {clonedIncident.TicketNumber}";

            // todo: discuss if entirely necessary to populate the first name and surname for the child.

            service.Create(clonedIncident);

            // Create the shell

        }
    }
}
