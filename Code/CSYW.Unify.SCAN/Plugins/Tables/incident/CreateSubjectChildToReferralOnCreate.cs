using System;
using System.ComponentModel;
using System.Linq;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using CSYW.Unify.SCAN.Plugins.Extensions;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;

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

        private const string SCAN_SUPPORT_LEVEL = "SCAN";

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

            var targetEntity = target.ToEntity<Incident>();

            // Check whether the child case is already linked with the parent case
            if (targetEntity.hs_SubjectChild != null) return;

            // will not create shell identity if cannot derive contact to drawn Person Details from
            if (string.IsNullOrWhiteSpace(targetEntity.hs_PersonID)) return;
            
            var queryExpression = new QueryExpression("contact");
            queryExpression.Criteria.AddCondition("hs_personid", ConditionOperator.Equal, targetEntity.hs_PersonID);
            queryExpression.ColumnSet = new ColumnSet(
                "firstname", "lastname", "hs_birthdate", "hs_dateofbirthstatus", "hs_birthdateconfidence",
                "hs_dobconfidencelevel", "hs_estimatedage", "hs_sexref",
                "hs_currenteducationcentre", "hs_indigenousstatus", "hs_ethnicity", 
                "hs_primaryaddress", "hs_primarylanguagesid", "hs_supportlevels");

            var contactsFound = service.RetrieveMultiple(queryExpression);

            if (contactsFound.Entities.Count == 0)
            {
                tracingService.Trace($"No contacts found with Person Identifier '{targetEntity.hs_PersonID}'");
                return;
            }

            var contact = contactsFound.Entities.First();

            var clonedIncident = CloneReferralForShellCase(target);

            CopyPersonDetailsToIncident(clonedIncident, contact, service, tracingService);
            
            service.Create(clonedIncident);

            UpdateSupportLevel(contact, targetEntity, service, tracingService);
        }

        /// <summary>
        /// Update the 'hs_supportlevels' flag for the Contact record if it not set for SCAN.
        /// 
        /// This is important to flag the text value as it is used by the cloud flow to maintain Person details on the Involved Person record and the Subject Child Incident / aka Shell Case or Child Case
        /// </summary>
        /// <param name="contact"> the contact to update the support levle</param>
        /// <param name="incident">the incident which the plugin is currently dealing with</param>
        /// <param name="service"></param>
        /// <param name="tracingService"></param>
        private static void UpdateSupportLevel(Entity contact, Incident incident, IOrganizationService service, ITracingService tracingService)
        {
            if (!contact.Contains("hs_supportlevels") || contact.GetAttributeValue<string>("hs_supportlevels") == null || contact.GetAttributeValue<string>("hs_supportlevels") == string.Empty)
            {
                contact.Attributes["hs_supportlevels"] = SCAN_SUPPORT_LEVEL;

                if (!string.IsNullOrWhiteSpace(incident.hs_PersonID))
                {
                    tracingService.Trace($"Update Support Level for Contact with ICMS Person Id '{incident.hs_PersonID}'");
                }
                
                service.Update(contact);
            }
        }

        // todo: do early bound class for contact/person
        private static void CopyPersonDetailsToIncident(Incident clonedIncident, Entity contact, IOrganizationService service, ITracingService tracingService)
        {
            clonedIncident.hs_SubjectChild = new EntityReference("contact", contact.Id);

            if (contact.Contains("firstname") && !string.IsNullOrWhiteSpace(contact.GetAttributeValue<string>("firstname")))
            {
                clonedIncident.hs_ChildFirstName = contact.GetAttributeValue<string>("firstname");
            }

            if (contact.Contains("lastname") && !string.IsNullOrWhiteSpace(contact.GetAttributeValue<string>("lastname")))
            {
                clonedIncident.hs_ChildSurname = contact.GetAttributeValue<string>("lastname");
            }

            if (contact.Contains("hs_birthdate") && contact.GetAttributeValue<DateTime?>("hs_birthdate") != null)
            {
                clonedIncident.hs_BirthDate = contact.GetAttributeValue<DateTime>("hs_birthdate");
            }

            // this field is used in SCAN screens and populated via the original Canvas App
            if (contact.Contains("hs_birthdateconfidence"))
            {
                clonedIncident.hs_DateofBirthConfidence = Utility.GetAttrEntityReferenceValue(contact, "hs_birthdateconfidence");
            }
            // this value get set during the full person sync
            // we should not be using this value any more, but to safeguard against legacy contact records
            else if (contact.Contains("hs_dateofbirthstatus"))
            {
                clonedIncident.hs_DateofBirthConfidence = Utility.GetReferenceDataByName(service, "hs_dateofbirthconfidence", contact.GetAttributeValue<string>("hs_dateofbirthstatus"))?.ToEntityReference();
            }
            // this value get set during the quick sync
            // we should not be using this value any more, but to safeguard against legacy contact records
            else if (contact.Contains("hs_dobconfidencelevel"))
            {
                clonedIncident.hs_DateofBirthConfidence = Utility.GetReferenceDataByName(service, "hs_dateofbirthconfidence", contact.GetAttributeValue<string>("hs_dobconfidencelevel"))?.ToEntityReference();
            }

            if (contact.Contains("hs_estimatedage") && !string.IsNullOrWhiteSpace(contact.GetAttributeValue<string>("hs_estimatedage")))
            {
                clonedIncident.hs_EstimatedAge = contact.GetAttributeValue<string>("hs_estimatedage");
            }

            clonedIncident.hs_GenderReference = Utility.GetAttrEntityReferenceValue(contact, "hs_sexref");
            clonedIncident.hs_SchoolorChildCareCentre = Utility.GetAttrEntityReferenceValue(contact, "hs_currenteducationcentre");
            clonedIncident.hs_IndigenousStatus = Utility.GetAttrEntityReferenceValue(contact, "hs_indigenousstatus");
            clonedIncident.hs_Ethnicity = Utility.GetAttrEntityReferenceValue(contact, "hs_ethnicity");

            if (contact.Contains("hs_primaryaddress"))
            {
                var addressReference = contact.GetAttributeValue<EntityReference>("hs_primaryaddress");
                clonedIncident.hs_PrimaryAddress = addressReference;
                var address = service.Retrieve("hs_address", addressReference.Id, new ColumnSet("hs_fulladdress", "hs_suburb_householdaddress_1", "hs_postcode"));

                if (address.Contains("hs_fulladdress"))
                {
                    clonedIncident.hs_StreetAddress = address.GetAttributeValue<string>("hs_fulladdress");
                }

                if (address.Contains("hs_suburb_householdaddress_1"))
                {
                    clonedIncident.hs_SuburbTown = address.GetAttributeValue<string>("hs_suburb_householdaddress_1");
                }

                if (address.Contains("hs_postcode"))
                {
                    clonedIncident.hs_PostCodeText = address.GetAttributeValue<string>("hs_postcode");

                    int postcode = int.TryParse(clonedIncident.hs_PostCodeText, out postcode) ? postcode : 0;
                    if (postcode != 0)
                    {
                        clonedIncident.hs_Postcode = postcode;
                    }
                }
            }

            if (contact.Contains("hs_primarylanguagesid"))
            {
                var primaryLanguageIdEntityReference = Utility.GetAttrEntityReferenceValue(contact, "hs_primarylanguagesid");
                tracingService.Trace($"Primary Language name: {primaryLanguageIdEntityReference?.Name}");
                clonedIncident.hs_PrimaryLanguage = primaryLanguageIdEntityReference;
            }
        }

        private static Incident CloneReferralForShellCase(Entity target)
        {
            var clone = target.Clone();
            var clonedIncident = clone.ToEntity<Incident>();
            clonedIncident.Title = $"{clonedIncident.hs_SubjectFullName} - Subject Child - {clonedIncident.TicketNumber}";
            clonedIncident.TicketNumber = null;
            clonedIncident.hs_CaseScope = hs_CaseScope.Subject;
            clonedIncident.hs_ExistingReferral = target.ToEntityReference();
            clonedIncident.hs_ReferralCriteria = null;
            clonedIncident.hs_SubjectChildExists = false;
            clonedIncident.ParentCaseId = target.ToEntityReference();
            clonedIncident.RouteCase = false;
            return clonedIncident;
        }
    }
}
