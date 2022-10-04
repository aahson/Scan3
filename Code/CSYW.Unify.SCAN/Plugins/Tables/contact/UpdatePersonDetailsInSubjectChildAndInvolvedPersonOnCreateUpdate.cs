using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Client;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Collections.Generic;
using System.Linq;

namespace CSYW.Unify.SCAN.Plugins.Tables.contact
{
    /// <summary>
    /// Plugin steps:
    /// 	StepName	            PrimaryObjectType	PrimaryObjectTypeName	Message	    ExecutionStage      FilteringAttributes	    ExecutionOrder
    /// 	... Create of contact	contact	            Person	                Create	    Post-operation	                            2
    /// 	... Update of contact	contact	            Person	                Update	    Post-operation	    hs_childsafetyservicecentre,hs_indigenousstatus,hs_currenteducationcentre,hs_currentscansubjectcase,hs_birthdate,hs_birthdateconfidence,hs_estimatedage,hs_ethnicity,firstname,fullname,lastname,hs_personid,hs_primaryaddress,hs_primarylanguagesid,hs_sexref,hs_supportlevels	2	

    /// Updates the person details in the SCAN Subject Child case and Involved Person when a person is created or updated.
    /// 
    /// </summary>
    public class UpdatePersonDetailsInSubjectChildAndInvolvedPersonOnCreateUpdate : IPlugin
    {
        public void Execute(IServiceProvider serviceProvider)
        {
            var tracingService = (ITracingService)serviceProvider.GetService(typeof(ITracingService));
            var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));
            var factory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));
            var adminService = factory.CreateOrganizationService(null);

            if (!context.InputParameters.Contains("Target") || !(context.InputParameters["Target"] is Entity)) return;

            try
            {
                var personEnt = ((Entity)context.InputParameters["Target"]).ToEntity<Contact>();
                Contact personPreImageEnt = null;
                Contact personPostImageEnt = null;

                //tracingService.Trace($"Depth = {context.Depth}. MessageName  = {context.MessageName}. Person id = {personEnt?.Id}"); // Comment out to stop excess logging.
                if (context.Depth > 5) return; // Just in case.

                bool isCreateOp = false;
                if (context.MessageName == "Create")
                {
                    isCreateOp = true;
                }
                else if (context.MessageName == "Update")
                {
                    isCreateOp = false;

                    if (!context.PreEntityImages.Contains("Image") || !(context.PreEntityImages["Image"] is Entity)) return;
                    if (!context.PostEntityImages.Contains("Image") || !(context.PostEntityImages["Image"] is Entity)) return;

                    personPreImageEnt = ((Entity)context.PreEntityImages["Image"]).ToEntity<Contact>();
                    personPostImageEnt = ((Entity)context.PostEntityImages["Image"]).ToEntity<Contact>();
                }
                else
                {
                    return; // Unknowns message.
                }

                SyncPersonDetailsToSubjectChildAndInvolvedPerson(adminService, tracingService, personEnt, personPreImageEnt, personPostImageEnt, isCreateOp);
            }
            catch (Exception ex)
            {
                tracingService.Trace("Error: " + ex);
                throw new InvalidPluginExecutionException($"Error occurred in plugin {nameof(UpdatePersonDetailsInSubjectChildAndInvolvedPersonOnCreateUpdate)}: {ex.Message}", ex);
            }
        }

        private void SyncPersonDetailsToSubjectChildAndInvolvedPerson(IOrganizationService service, ITracingService tracingService,
            Contact personEnt, Contact personPreImageEnt, Contact personPostImageEnt, bool isCreateOp)
        {
            const string funcName = nameof(SyncPersonDetailsToSubjectChildAndInvolvedPerson);

            // tracingService.Trace($"{funcName}: Reading person record");
            //var curPersonEnt = service.Retrieve("contact", (Guid)personEnt.Id, new ColumnSet(true)).ToEntity<Contact>();

            // Note: the fields being checked here need to registered in the postimage.
            // The postimage saves doing another read on the person table.
            bool isValidPerson = (
                personPostImageEnt.hs_CurrentSCANSubjectCase != null &&
                !string.IsNullOrWhiteSpace(personPostImageEnt.hs_supportlevels) &&
                personPostImageEnt.hs_supportlevels.Contains("SCAN") &&
                !string.IsNullOrWhiteSpace(personPostImageEnt.hs_PersonID) &&
                !string.IsNullOrWhiteSpace(personPostImageEnt.hs_partyIdstring) &&
                personPostImageEnt.StateCode == ContactState.Active);
            if (!isValidPerson)
            {
                //tracingService.Trace($"{funcName}: hs_PersonID = {personPostImageEnt.hs_PersonID}, hs_PartyIdString = {personPostImageEnt.hs_partyIdstring}, hs_CurrentSCANSubjectCase = {personPostImageEnt.hs_CurrentSCANSubjectCase?.Id}, personPostImageEnt.hs_SupportLevels = {personPostImageEnt.hs_supportlevels}, StateCode = {personPostImageEnt.StateCode}");
                //tracingService.Trace($"{funcName}: Skipping: person {personEnt.Id} ({personPostImageEnt.hs_PersonID}) is not an active SCAN client person linked to a current SCAN Subject Case");
                return; // Nothing to do. The person's fields have not changed.
            };

            // If the person record has been updated then check if one of the fields we are interested in has changed.
            if (!isCreateOp)
            {
                var fieldsHaveChanged = CheckPersonHasChanged(tracingService, personPreImageEnt, personPostImageEnt);
                if (!fieldsHaveChanged)
                {
                    //tracingService.Trace($"{funcName}: Skipping: person {personEnt.Id} ({personEnt.hs_PersonID}) has no actual changes to trigger fields");
                    return; // Nothing to do. The person's fields have not changed.
                }
            }

            UpdateSubjectChildAndInvolvedPerson(service, tracingService, personPostImageEnt);
        }

        private void UpdateSubjectChildAndInvolvedPerson(IOrganizationService service, ITracingService tracingService,
                Contact personEnt)
        {
            const string funcName = nameof(UpdateSubjectChildAndInvolvedPerson);

            var subjectChildCaseEnts = GetActiveSubjectChildCasesForPerson(service, personEnt.Id);
            tracingService.Trace($"{funcName}: Found {subjectChildCaseEnts.Count} active Subject Child case(s) for the person");

            var involvedPersonEnts = GetActiveInvolvedPersonsForPerson(service, personEnt.Id);
            tracingService.Trace($"{funcName}: Found {involvedPersonEnts.Entities.Count} active Involved Person(s) for the person");

            if (subjectChildCaseEnts.Count == 0 && involvedPersonEnts.TotalRecordCount == 0) return; // Nothing to do.

            // Get the person's primary address.
            Entity primaryAddressEnt = null;
            if (personEnt.hs_PrimaryAddress != null)
            {
                tracingService.Trace($"{funcName}: Reading primary address {personEnt.hs_PrimaryAddress.Id} for the person");
                primaryAddressEnt = service.Retrieve("hs_address", personEnt.hs_PrimaryAddress.Id, new ColumnSet(true));
            }

            foreach (var subjectChildCaseEnt in subjectChildCaseEnts)
            {
                UpdateSubjectChild(service, tracingService, subjectChildCaseEnt, personEnt, primaryAddressEnt);
            }

            foreach (var involvedPersonEnt in involvedPersonEnts.Entities)
            {
                UpdateInvolvedPerson(service, tracingService, involvedPersonEnt, personEnt, primaryAddressEnt);
            }
        }

        private void UpdateSubjectChild(IOrganizationService service, ITracingService tracingService,
            Incident subjectChildCaseEnt, Contact personEnt, Entity primaryAddressEnt)
        {
            const string funcName = nameof(UpdateSubjectChild);

            tracingService.Trace($"{funcName}: Subject Child case record is {subjectChildCaseEnt.Id}(incident)");

            // Update the following Subject Child case fields but only if the field has changed.

            /* TODO: ...
                 item/hs_birthdate": "@triggerOutputs()?['body/hs_birthdate']",
                "item/hs_personid": "@triggerOutputs()?['body/hs_personid']",
                "item/hs_postcodetext": "@outputs('Get_Address')?['body/hs_postcode']",
                "item/hs_streetaddress": "@outputs('Get_Address')?['body/hs_name']",
                "item/hs_childfirstname": "@triggerOutputs()?['body/firstname']",
                "item/hs_subjectfullname": "@triggerOutputs()?['body/fullname']",
                "item/hs_childsurname": "@triggerOutputs()?['body/lastname']",
                "item/hs_suburbtown": "@outputs('Get_Address')?['body/hs_suburb_householdaddress_1']",
                "item/_hs_managingcssc_value": "@triggerOutputs()?['body/_hs_childsafetyservicecentre_value']",
                "item/_hs_dateofbirthconfidence_value": "@triggerOutputs()?['body/_hs_birthdateconfidence_value']",
                "item/_hs_ethnicity_value": "@triggerOutputs()?['body/_hs_ethnicity_value']",
                "item/_hs_indigenousstatus_value": "@triggerOutputs()?['body/_hs_indigenousstatus_value']",
                "item/_hs_primaryaddress_value": "@triggerOutputs()?['body/_hs_primaryaddress_value']",
                "item/_hs_primarylanguage_value": "@triggerOutputs()?['body/_hs_primarylanguagesid_value']",
                "item/_hs_schoolorchildcarecentre_value": "@triggerOutputs()?['body/_hs_currenteducationcentre_value']",
                "item/_hs_genderreference_value": "@triggerOutputs()?['body/_hs_sexref_value']"
             */
        }

        private void UpdateInvolvedPerson(IOrganizationService service, ITracingService tracingService,
            Entity involvedPersonEnt, Contact personEnt, Entity primaryAddressEnt)
        {
            const string funcName = nameof(UpdateInvolvedPerson);

            tracingService.Trace($"{funcName}: Involved Person record is {involvedPersonEnt.Id}(hs_involvedperson)");

            // Update the following Involved Person fields but only if the field has changed.

            /* TODO: ...
                "item/hs_address": "@outputs('Get_Address')?['body/hs_name']",
                "item/hs_dateofbirth": "@triggerOutputs()?['body/hs_birthdate']",
                "item/hs_estimatedage": "@triggerOutputs()?['body/hs_estimatedage']",
                "item/hs_name": "@triggerOutputs()?['body/fullname']",
                "item/hs_postcode": "@outputs('Get_Address')?['body/hs_postcode']",
                "item/hs_suburb": "@outputs('Get_Address')?['body/hs_suburb_householdaddress_1']",
                "item/_hs_dateofbirthconfidence_value": "@triggerOutputs()?['body/_hs_birthdateconfidence_value']",
                "item/_hs_ethnicity_value": "@triggerOutputs()?['body/_hs_ethnicity_value']",
                "item/_hs_indigenousstatus_value": "@triggerOutputs()?['body/_hs_indigenousstatus_value']",
                "item/_hs_primarylanguage_value": "@triggerOutputs()?['body/_hs_primarylanguagesid_value']",
                "item/_hs_sex_value": "@triggerOutputs()?['body/_hs_sexref_value']"
            */
        }

        private List<Incident> GetActiveSubjectChildCasesForPerson(IOrganizationService service, Guid personId)
        {
            List<Incident> subjectChildCases = null;
            using (var ctx = new OrganizationServiceContext(service))
            {
                // Cases linked to the person where:
                //  Case scope is Subject Child (717710001) and active,
                //  Parent case scope is Family (717710000) and active.
                subjectChildCases = (
                    from sc in ctx.CreateQuery<Incident>() // Subject Child case
                    join fc in ctx.CreateQuery<Incident>() // Family case
                        on sc.ParentCaseId.Id equals fc.IncidentId
                    where sc.hs_SubjectChild != null && sc.hs_SubjectChild.Id == personId
                    where sc.hs_CaseScope == hs_CaseScope.Subject
                    where fc.hs_CaseScope == hs_CaseScope.Family
                    where sc.StateCode == IncidentState.Active
                    where fc.StateCode == IncidentState.Active
                    orderby sc.CreatedOn
                    select new Incident
                    {
                        Id = sc.Id,
                        Title  = sc.Title,
                        hs_EstimatedAge = sc.hs_EstimatedAge,
                        hs_BirthDate = sc.hs_BirthDate,
                        hs_PersonID = sc.hs_PersonID,
                        hs_PostCodeText = sc.hs_PostCodeText,
                        hs_StreetAddress = sc.hs_StreetAddress,
                        hs_ChildFirstName = sc.hs_ChildFirstName,
                        hs_SubjectFullName = sc.hs_SubjectFullName,
                        hs_ChildSurname = sc.hs_ChildSurname,
                        hs_SuburbTown = sc.hs_SuburbTown,
                        hs_ManagingCSSC = sc.hs_ManagingCSSC,
                        hs_DateofBirthConfidence= sc.hs_DateofBirthConfidence,
                        hs_Ethnicity = sc.hs_Ethnicity,
                        hs_IndigenousStatus = sc.hs_IndigenousStatus,                      
                        hs_PrimaryAddress = sc.hs_PrimaryAddress,
                        hs_PrimaryLanguage= sc.hs_PrimaryLanguage,
                        hs_SchoolorChildCareCentre = sc.hs_SchoolorChildCareCentre,
                        hs_GenderReference = sc.hs_GenderReference,
                        OwnerId = sc.OwnerId
                  }
                ).ToList();
            }
            return subjectChildCases;
        }

        private EntityCollection GetActiveInvolvedPersonsForPerson(IOrganizationService service, Guid personId)
        {
            // Get active Involved Person records for the person which have an active Family case.
            // 717710000 = Family
            string query = @"<fetch distinct='true'>
              <entity name='hs_involvedperson'>
                <attribute name='hs_involvedpersonid' />
                <attribute name='hs_name' />
                <attribute name='hs_preferredname' />
                <attribute name='hs_case' />
                <attribute name='hs_personid' />
                <attribute name='hs_address' />
                <attribute name='hs_dateofbirth' />
                <attribute name='hs_estimatedage' />
                <attribute name='hs_name' />
                <attribute name='hs_postcode' />
                <attribute name='hs_suburb' />
                <attribute name='hs_dateofbirthconfidence' />
                <attribute name='hs_ethnicity' />
                <attribute name='hs_indigenousstatus' />
                <attribute name='hs_primarylanguage' />
                <attribute name='hs_sex' />
                <attribute name='ownerid' />
                <link-entity name='incident' to='hs_case' from='incidentid' alias='fc' link-type='inner'>
                  <attribute name='incidentid' />
                  <attribute name='title' />
                  <attribute name='hs_familyname' />
                  <filter>
                    <condition attribute='hs_casescope' operator='eq' value='717710000' />
                    <condition attribute='statecode' operator='eq' value='0' />
                  </filter>
                </link-entity>
                <filter>
                  <condition attribute='hs_person' operator='eq' value='" + personId + @"'/>
                  <condition attribute='statecode' operator='eq' value='0' />
                </filter>
              </entity>
            </fetch>";

            // TODO: Create Early Bound class for hs_involvedperson table.

            return service.RetrieveMultiple(new FetchExpression(query));
        }

        private bool CheckPersonHasChanged(ITracingService tracingService,
            Contact personPreImageEnt, Contact personPostImageEnt)
        {
            const string funcName = nameof(SyncPersonDetailsToSubjectChildAndInvolvedPerson);
            bool fieldsHaveChanged = false;

            if (String.Compare(personPreImageEnt.hs_supportlevels, personPostImageEnt.hs_supportlevels) != 0)
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_supportlevels changed: from {personPreImageEnt.hs_supportlevels} to {personPostImageEnt.hs_supportlevels}");
            }

            if (personPreImageEnt.hs_CurrentSCANSubjectCase?.Id != personPostImageEnt.hs_CurrentSCANSubjectCase?.Id)
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_currentscansubjectcase changed: from {personPreImageEnt.hs_CurrentSCANSubjectCase} to {personPostImageEnt.hs_CurrentSCANSubjectCase}");
            }

            if (String.Compare(personPreImageEnt.hs_EstimatedAge, personPostImageEnt.hs_EstimatedAge) != 0)
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_estimatedage changed: from {personPreImageEnt.hs_EstimatedAge} to {personPostImageEnt.hs_EstimatedAge}");
            }

            if ((personPreImageEnt.hs_Birthdate != null && !personPreImageEnt.hs_Birthdate.Equals(personPostImageEnt.hs_Birthdate)) ||
                (personPostImageEnt.hs_Birthdate != null && !personPostImageEnt.hs_Birthdate.Equals(personPreImageEnt.hs_Birthdate)))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_birthdate changed: from {personPreImageEnt.hs_Birthdate} to {personPostImageEnt.hs_Birthdate}");
            }

            // TODO:
            //   hs_personid
            //   firstname
            //   fullname
            //   lastname
            //   hs_childsafetyservicecentre
            //   hs_birthdateconfidence
            //   hs_ethnicity
            //   hs_indigenousstatus
            //   hs_primaryaddress
            //   hs_primarylanguagesid
            //   hs_currenteducationcentre
            //   hs_sexref

            return fieldsHaveChanged;
        }
    }
}
