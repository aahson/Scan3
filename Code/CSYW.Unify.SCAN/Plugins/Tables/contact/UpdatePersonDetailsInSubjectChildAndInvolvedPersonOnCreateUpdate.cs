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
    /// Plugin steps/actions:
    /// 	StepName	                                                    PrimaryObjectType	PrimaryObjectTypeName	Message	                                        ExecutionStage      FilteringAttributes	    ExecutionOrder
    /// 	... Create of contact	                                        contact	            Person	                Create	                                        Post-operation	                            2
    /// 	... Update of contact	                                        contact	            Person	                Update	                                        Post-operation	    hs_childsafetyservicecentre,hs_indigenousstatus,hs_currenteducationcentre,hs_currentscansubjectcase,hs_birthdate,hs_birthdateconfidence,hs_estimatedage,hs_ethnicity,firstname,fullname,lastname,hs_partyidstring,hs_personid,hs_primaryaddress,hs_primarylanguagesid,hs_sexref,statecode,hs_supportlevels	        2	
    /// 	... hs_PersonUpdateSubjectChildAndInvolvedPerson of contact	    contact	            Person	                hs_PersonUpdateSubjectChildAndInvolvedPerson	Post-operation	                            1
    /// 
    /// Updates the person details in the associated SCAN Subject Child case and Involved Person records when a person is created or updated.
    /// 
    /// The hs_PersonUpdateSubjectChildAndInvolvedPerson plugin action allows the front end (javascript) to force an update even if the person record has not changed. This is useful
    /// when the records get out-of-sync and have stale data. The corresponding workflow action is "Person - Update Subject Child And Involved Person".
    /// </summary>
    public class UpdatePersonDetailsInSubjectChildAndInvolvedPersonOnCreateUpdate : IPlugin
    {
        public void Execute(IServiceProvider serviceProvider)
        {
            var tracingService = (ITracingService)serviceProvider.GetService(typeof(ITracingService));
            var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));
            var factory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));
            var adminService = factory.CreateOrganizationService(null);

            tracingService.Trace($"Depth = {context.Depth}. MessageName = {context.MessageName}"); // Comment out to stop excess logging.

            if (context.InputParameters == null || !context.InputParameters.Contains("Target"))
            {
                tracingService.Trace("Missing Target");
                return;
            }

            try
            {
                Contact personEnt = null;
                EntityReference personEntRef = null;
                if (context.InputParameters["Target"] is Entity)
                {
                    personEnt = ((Entity)context.InputParameters["Target"]).ToEntity<Contact>();
                    personEntRef = personEnt.ToEntityReference();
                }
                else if (context.InputParameters["Target"] is EntityReference)
                {
                    personEntRef = context.InputParameters["Target"] as EntityReference;
                    personEnt = adminService.Retrieve(personEntRef.LogicalName, personEntRef.Id, new ColumnSet(true))?.ToEntity<Contact>();
                }
                else
                {
                    tracingService.Trace("Invalid Target type");
                    return;
                }

                Contact personPreImageEnt = null;
                Contact personPostImageEnt = null;

                //tracingService.Trace($"Depth = {context.Depth}. MessageName = {context.MessageName}. Person id = {personEnt?.Id}"); // Comment out to stop excess logging.
                if (context.Depth > 5) return; // Just in case.

                bool isCreateOp = false;
                bool isForcedUpdate = false;
                if (context.MessageName == "Create") // When a person (contact) record is created.
                {
                    isCreateOp = true;
                }
                else if (context.MessageName == "Update")  // When certain fields on a person (contact) record have changed.
                {
                    isCreateOp = false;

                    if (!context.PreEntityImages.Contains("Image") || !(context.PreEntityImages["Image"] is Entity)) return;
                    if (!context.PostEntityImages.Contains("Image") || !(context.PostEntityImages["Image"] is Entity)) return;

                    personPreImageEnt = ((Entity)context.PreEntityImages["Image"]).ToEntity<Contact>(); // The database record before the change.
                    personPostImageEnt = ((Entity)context.PostEntityImages["Image"]).ToEntity<Contact>(); // The database record after the change.
                }
                else if (context.MessageName == "hs_PersonUpdateSubjectChildAndInvolvedPerson") // Forced update
                {
                    isCreateOp = false;
                    isForcedUpdate = true;
                }
                else
                {
                    return; // Unknowns message.
                }

                SyncPersonDetailsToSubjectChildAndInvolvedPerson(adminService, tracingService, personEnt, personPreImageEnt, personPostImageEnt, isCreateOp, isForcedUpdate);
            }
            catch (Exception ex)
            {
                tracingService.Trace("Error: " + ex);
                throw new InvalidPluginExecutionException($"Error occurred in plugin {nameof(UpdatePersonDetailsInSubjectChildAndInvolvedPersonOnCreateUpdate)}: {ex.Message}", ex);
            }
        }

        /// <summary>
        /// Update the person's active Subject Child cases and active Involved Person records with the changes to the person's details.
        /// </summary>
        private void SyncPersonDetailsToSubjectChildAndInvolvedPerson(IOrganizationService service, ITracingService tracingService,
            Contact targetPersonEnt, Contact personPreImageEnt, Contact personPostImageEnt, bool isCreateOp, bool isForcedUpdate)
        {
            //const string funcName = nameof(SyncPersonDetailsToSubjectChildAndInvolvedPerson);

            Contact personEnt = isCreateOp || isForcedUpdate ? targetPersonEnt : personPostImageEnt;

            // Note: the fields being checked here need to registered in the postimage.
            // The targetPersonEnt/postimage records saves doing a db read on the person table.
            // The hs_CurrentSCANSubjectCase field is set by the "Subject Child - On Person Link set active subject case" workflow when
            // the incident.hs_subjectchild (Subject Child Person Record) field is set. Note: it's not triggered on the create of the incident record only on the update.
            // The hs_supportlevels field is only set by the SCAN person sync. It was a workaround to help stop then deprecated cloudflow from firing so often.
            // The hs_PersonID and hs_partyIdstring fields indicate it's a synched ICMS person.
            // Commented out the hs_CurrentSCANSubjectCase check because it prevents Involved Person records being updated for a person who is not a subject child.
            // The check probably was originally added to improve performance.
            bool isValidPerson = (
                //personEnt.hs_CurrentSCANSubjectCase != null && // The person has an active Subject Child case. Commented out so Involved Persons can be updated.
                !string.IsNullOrWhiteSpace(personEnt.hs_supportlevels) &&
                personEnt.hs_supportlevels.Contains("SCAN") &&
                !string.IsNullOrWhiteSpace(personEnt.hs_PersonID) && 
                !string.IsNullOrWhiteSpace(personEnt.hs_partyIdstring) &&
                personEnt.StateCode == ContactState.Active);

            if (!isValidPerson)
            {
                //tracingService.Trace($"{funcName}: hs_PersonID = {personPostImageEnt.hs_PersonID}, hs_PartyIdString = {personPostImageEnt.hs_partyIdstring}, hs_CurrentSCANSubjectCase = {personPostImageEnt.hs_CurrentSCANSubjectCase?.Id}, personPostImageEnt.hs_SupportLevels = {personPostImageEnt.hs_supportlevels}, StateCode = {personPostImageEnt.StateCode}");
                //tracingService.Trace($"{funcName}: Skipping: person {personEnt.Id} ({personPostImageEnt.hs_PersonID}) is not an active SCAN client person linked to a current SCAN Subject Case");
                return; // Nothing to do. The person's fields have not changed.
            };

            // If the person record has been updated then check if one of the fields we are interested in has changed.
            // Don't check if it's a forced updated.
            if (!isCreateOp && !isForcedUpdate)
            {
                var fieldsHaveChanged = CheckPersonHasChanged(tracingService, personPreImageEnt, personPostImageEnt);
                if (!fieldsHaveChanged)
                {
                    //tracingService.Trace($"{funcName}: Skipping: person {personEnt.Id} ({personPostImageEnt.hs_PersonID}) has no actual changes to trigger fields");
                    return; // Nothing to do. The person's fields have not changed.
                }
            }

            UpdateSubjectChildAndInvolvedPerson(service, tracingService, personEnt);
        }

        /// <summary>
        /// Update the person's active Subject Child cases and active Involved Person records with the changes to the person's details.
        /// </summary>
        private void UpdateSubjectChildAndInvolvedPerson(IOrganizationService service, ITracingService tracingService,
                Contact personEnt)
        {
            const string funcName = nameof(UpdateSubjectChildAndInvolvedPerson);

            var subjectChildCaseEnts = GetActiveSubjectChildCasesForPerson(service, personEnt.Id);
            tracingService.Trace($"{funcName}: Found {subjectChildCaseEnts.Count} active Subject Child case(s) for person {personEnt.Id}({personEnt.hs_PersonID})");

            var involvedPersonEnts = GetActiveInvolvedPersonsForPerson(service, personEnt.Id);
            tracingService.Trace($"{funcName}: Found {involvedPersonEnts.Count} active Involved Person(s) for the person");

            if (subjectChildCaseEnts.Count == 0 && involvedPersonEnts.Count == 0) return; // Nothing to do.

            // Get the person's primary address.
            Entity primaryAddressEnt = null;
            if (personEnt.hs_PrimaryAddress != null)
            {
                tracingService.Trace($"{funcName}: Reading primary address {personEnt.hs_PrimaryAddress.Id}(hs_address) for the person");
                primaryAddressEnt = service.Retrieve("hs_address", personEnt.hs_PrimaryAddress.Id, new ColumnSet(true));
            }

            foreach (var subjectChildCaseEnt in subjectChildCaseEnts)
            {
                UpdateSubjectChildCase(service, tracingService, subjectChildCaseEnt, personEnt, primaryAddressEnt);
            }

            foreach (var involvedPersonEnt in involvedPersonEnts)
            {
                UpdateInvolvedPerson(service, tracingService, involvedPersonEnt, personEnt, primaryAddressEnt);
            }
        }

        /// <summary>
        /// Update the Subject Child case (incident) record using the person's current details. 
        /// Only updates fields which have changed.
        /// </summary>
        private void UpdateSubjectChildCase(IOrganizationService service, ITracingService tracingService,
            Incident subjectChildCaseEnt, Contact personEnt, Entity primaryAddressEnt)
        {
            const string funcName = nameof(UpdateSubjectChildCase);

            tracingService.Trace($"{funcName}: Subject Child case record is {subjectChildCaseEnt.Id}(incident)");

            var subjectChildCaseToUpdateEnt = new Incident() {Id = subjectChildCaseEnt.Id};

            // Update the following Subject Child case fields but only if the field has changed.
                
            /* Mapping logic from the deprecated cloudflow:
                "item/hs_birthdate": "@triggerOutputs()?['body/hs_birthdate']",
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

            bool hasFieldsChanged = false;

            // Update hs_BirthDate.
            var pre_hs_BirthDate = subjectChildCaseEnt.hs_BirthDate;
            var post_hs_BirthDate = personEnt.hs_Birthdate;
            if (HasFieldChanged(pre_hs_BirthDate, post_hs_BirthDate))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_BirthDate changed: from {pre_hs_BirthDate} to {post_hs_BirthDate}");
                subjectChildCaseToUpdateEnt.hs_BirthDate = post_hs_BirthDate;
            }

            // Update hs_PersonID.
            var pre_hs_PersonID = subjectChildCaseEnt.hs_PersonID; // e.g. "9309942E"
            var post_hs_PersonID = personEnt.hs_PersonID;
            if (HasFieldChanged(pre_hs_PersonID, post_hs_PersonID))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_personid changed: from {pre_hs_PersonID} to {post_hs_PersonID}");
                subjectChildCaseToUpdateEnt.hs_PersonID = post_hs_PersonID;
            }

            // Update hs_PostCodeText.
            var pre_hs_PostCodeText = subjectChildCaseEnt.hs_PostCodeText; // e.g. "4860"
            var post_hs_PostCodeText = Utility.GetAttrStringValue(primaryAddressEnt, "hs_postcode");
            if (HasFieldChanged(pre_hs_PostCodeText, post_hs_PostCodeText))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_PostCodeText changed: from {pre_hs_PostCodeText} to {post_hs_PostCodeText}");
                subjectChildCaseToUpdateEnt.hs_PostCodeText = post_hs_PostCodeText;
            }

            // Update hs_StreetAddress.
            var pre_hs_StreetAddress = subjectChildCaseEnt.hs_StreetAddress; // e.g. "13 MARY STREET INNISFAIL 4860"
            var post_hs_StreetAddress = Utility.GetAttrStringValue(primaryAddressEnt, "hs_name");
            if (HasFieldChanged(pre_hs_StreetAddress, post_hs_StreetAddress))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_StreetAddress changed: from {pre_hs_StreetAddress} to {post_hs_StreetAddress}");
                subjectChildCaseToUpdateEnt.hs_StreetAddress = post_hs_StreetAddress;
            }

            // Update hs_ChildFirstName.
            var pre_hs_ChildFirstName = subjectChildCaseEnt.hs_ChildFirstName;
            var post_hs_ChildFirstName = personEnt.FirstName;
            if (HasFieldChanged(pre_hs_ChildFirstName, post_hs_ChildFirstName))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_ChildFirstName changed: from {pre_hs_ChildFirstName} to {post_hs_ChildFirstName}");
                subjectChildCaseToUpdateEnt.hs_ChildFirstName = post_hs_ChildFirstName;
            }

            // Update hs_SubjectFullName.
            var pre_hs_SubjectFullName = subjectChildCaseEnt.hs_SubjectFullName;
            var post_hs_SubjectFullName = personEnt.FullName;
            if (HasFieldChanged(pre_hs_SubjectFullName, post_hs_SubjectFullName))
            {
                tracingService.Trace($"{funcName}: hs_SubjectFullName changed: from {pre_hs_SubjectFullName} to {post_hs_SubjectFullName}");
                subjectChildCaseToUpdateEnt.hs_SubjectFullName = post_hs_SubjectFullName;
            }

            // Update hs_ChildSurname.
            var pre_hs_ChildSurname = subjectChildCaseEnt.hs_ChildSurname;
            var post_hs_ChildSurname = personEnt.LastName;
            if (HasFieldChanged(pre_hs_ChildSurname, post_hs_ChildSurname))
            {
                hasFieldsChanged = true; 
                tracingService.Trace($"{funcName}: hs_ChildSurname changed: from {pre_hs_ChildSurname} to {post_hs_ChildSurname}");
                subjectChildCaseToUpdateEnt.hs_ChildSurname = post_hs_ChildSurname;
            }

            // Update hs_SuburbTown.
            var pre_hs_SuburbTown = subjectChildCaseEnt.hs_SuburbTown;
            var post_hs_SuburbTown = Utility.GetAttrStringValue(primaryAddressEnt, "hs_suburb_householdaddress_1");
            if (HasFieldChanged(pre_hs_SuburbTown, post_hs_SuburbTown))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_SuburbTown changed: from {pre_hs_SuburbTown} to {post_hs_SuburbTown}");
                subjectChildCaseToUpdateEnt.hs_SuburbTown = post_hs_SuburbTown;
            }

            // Update hs_ManagingCSSC.
            var pre_hs_ManagingCSSC = subjectChildCaseEnt.hs_ManagingCSSC; // e.g. "Bayside CSSC" team record.
            var post_hs_ManagingCSSC = personEnt.hs_ChildSafetyServiceCentre;
            if (HasFieldChanged(pre_hs_ManagingCSSC, post_hs_ManagingCSSC))
            {
                hasFieldsChanged = true; 
                tracingService.Trace($"{funcName}: hs_ManagingCSSC changed: from {pre_hs_ManagingCSSC?.Id} to {post_hs_ManagingCSSC?.Id}");
                subjectChildCaseToUpdateEnt.hs_ManagingCSSC = post_hs_ManagingCSSC;
            }

            // Update hs_DateofBirthConfidence.
            var pre_hs_DateofBirthConfidence = subjectChildCaseEnt.hs_DateofBirthConfidence; // e.g. "Reported" hs_dateofbirthconfidence record.
            var post_hs_DateofBirthConfidence = personEnt.hs_BirthDateConfidence;
            if (HasFieldChanged(pre_hs_DateofBirthConfidence, post_hs_DateofBirthConfidence))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_DateofBirthConfidence changed: from {pre_hs_DateofBirthConfidence?.Id} to {post_hs_DateofBirthConfidence?.Id}");
                subjectChildCaseToUpdateEnt.hs_DateofBirthConfidence = post_hs_DateofBirthConfidence;
            }

            // Update hs_Ethnicity.
            var pre_hs_Ethnicity = subjectChildCaseEnt.hs_Ethnicity; // e.g. "British" hs_ethnicityreference record.
            var post_hs_Ethnicity = personEnt.hs_Ethnicity;
            if (HasFieldChanged(pre_hs_Ethnicity, post_hs_Ethnicity))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_Ethnicity changed: from {pre_hs_Ethnicity?.Id} to {post_hs_Ethnicity?.Id}");
                subjectChildCaseToUpdateEnt.hs_Ethnicity = post_hs_Ethnicity;
            }

            // Update hs_IndigenousStatus.
            var pre_hs_IndigenousStatus = subjectChildCaseEnt.hs_IndigenousStatus; // e.g. "British" hs_IndigenousStatusreference record.
            var post_hs_IndigenousStatus = personEnt.hs_IndigenousStatus;
            if (HasFieldChanged(pre_hs_IndigenousStatus, post_hs_IndigenousStatus))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_IndigenousStatus changed: from {pre_hs_IndigenousStatus?.Id} to {post_hs_IndigenousStatus?.Id}");
                subjectChildCaseToUpdateEnt.hs_IndigenousStatus = post_hs_IndigenousStatus;
            }

            // Update hs_PrimaryAddress.
            var pre_hs_PrimaryAddress = subjectChildCaseEnt.hs_PrimaryAddress; // a hs_address record.
            var post_hs_PrimaryAddress = personEnt.hs_PrimaryAddress;
            if (HasFieldChanged(pre_hs_PrimaryAddress, post_hs_PrimaryAddress))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_PrimaryAddress changed: from {pre_hs_PrimaryAddress?.Id} to {post_hs_PrimaryAddress?.Id}");
                subjectChildCaseToUpdateEnt.hs_PrimaryAddress = post_hs_PrimaryAddress;
            }

            // Update hs_PrimaryLanguage.
            var pre_hs_PrimaryLanguage = subjectChildCaseEnt.hs_PrimaryLanguage; // e.g. "Croatian" hs_languagereference record.
            var post_hs_PrimaryLanguage = personEnt.hs_primarylanguagesid;
            if (HasFieldChanged(pre_hs_PrimaryLanguage, post_hs_PrimaryLanguage))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_PrimaryLanguage changed: from {pre_hs_PrimaryLanguage?.Id} to {post_hs_PrimaryLanguage?.Id}");
                subjectChildCaseToUpdateEnt.hs_PrimaryLanguage = post_hs_PrimaryLanguage;
            }

            // Update hs_SchoolorChildCareCentre.
            var pre_hs_SchoolorChildCareCentre = subjectChildCaseEnt.hs_SchoolorChildCareCentre; // e.g. "Nambour Christian College" account (Organisation) record.
            var post_hs_SchoolorChildCareCentre = personEnt.hs_CurrentEducationCentre;
            if (HasFieldChanged(pre_hs_SchoolorChildCareCentre, post_hs_SchoolorChildCareCentre))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_SchoolorChildCareCentre changed: from {pre_hs_SchoolorChildCareCentre?.Id} to {post_hs_SchoolorChildCareCentre?.Id}");
                subjectChildCaseToUpdateEnt.hs_SchoolorChildCareCentre = post_hs_SchoolorChildCareCentre;
            }

            // Update hs_GenderReference.
            var pre_hs_GenderReference = subjectChildCaseEnt.hs_GenderReference; // e.g. "Male" hs_genderreference record.
            var post_hs_GenderReference = personEnt.hs_sexref;
            if (HasFieldChanged(pre_hs_GenderReference, post_hs_GenderReference))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_GenderReference changed: from {pre_hs_GenderReference?.Id} to {post_hs_GenderReference?.Id}");
                subjectChildCaseToUpdateEnt.hs_GenderReference = post_hs_GenderReference;
            }

            if (hasFieldsChanged)
            {
                tracingService.Trace($"{funcName}: Updating record");
                service.Update(subjectChildCaseToUpdateEnt);              
            }
            else
            {
                tracingService.Trace($"{funcName}: Skipping: record has no changes");
            }
        }

        /// <summary>
        /// Update the Involved Person (hs_involvedperson) record using the person's current details. 
        /// Only updates fields which have changed.
        /// </summary>
        private void UpdateInvolvedPerson(IOrganizationService service, ITracingService tracingService,
            hs_involvedperson involvedPersonEnt, Contact personEnt, Entity primaryAddressEnt)
        {
            const string funcName = nameof(UpdateInvolvedPerson);

            tracingService.Trace($"{funcName}: Involved Person record is {involvedPersonEnt.Id}(hs_involvedperson)");

            // Update the following Involved Person fields but only if the field has changed.

            /* Mapping logic from the deprecated cloudflow:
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

            var involvedPersonToUpdateEnt = new hs_involvedperson() { Id = involvedPersonEnt.Id };

            bool hasFieldsChanged = false;

            // Update hs_Address.
            var pre_hs_Address = involvedPersonEnt.hs_Address;
            var post_hs_Address = Utility.GetAttrStringValue(primaryAddressEnt, "hs_name");
            if (HasFieldChanged(pre_hs_Address, post_hs_Address))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_Address changed: from {pre_hs_Address} to {post_hs_Address}");
                involvedPersonToUpdateEnt.hs_Address = post_hs_Address;
            }

            // Update hs_DateofBirth.
            var pre_hs_DateofBirth = involvedPersonEnt.hs_DateofBirth;
            var post_hs_DateofBirth = personEnt.hs_Birthdate;
            if (HasFieldChanged(pre_hs_DateofBirth, post_hs_DateofBirth))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_DateofBirth changed: from {pre_hs_DateofBirth} to {post_hs_DateofBirth}");
                involvedPersonToUpdateEnt.hs_DateofBirth = post_hs_DateofBirth;
            }

            // Update hs_EstimatedAge.
            var pre_hs_EstimatedAge = involvedPersonEnt.hs_EstimatedAge;
            var post_hs_EstimatedAge = personEnt.hs_EstimatedAge;
            if (HasFieldChanged(pre_hs_EstimatedAge, post_hs_EstimatedAge))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_EstimatedAge changed: from {pre_hs_EstimatedAge} to {post_hs_EstimatedAge}");
                involvedPersonToUpdateEnt.hs_EstimatedAge = post_hs_EstimatedAge;
            }

            // Update hs_name.
            var pre_hs_name = involvedPersonEnt.hs_name;
            var post_hs_name = personEnt.FullName;
            if (HasFieldChanged(pre_hs_name, post_hs_name))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_name changed: from {pre_hs_name} to {post_hs_name}");
                involvedPersonToUpdateEnt.hs_name = post_hs_name;
            }

            // Update hs_PostCode.
            var pre_hs_PostCode = involvedPersonEnt.hs_PostCode;
            var post_hs_PostCode = Utility.GetAttrStringValue(primaryAddressEnt, "hs_postcode");
            if (HasFieldChanged(pre_hs_PostCode, post_hs_PostCode))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_PostCode changed: from {pre_hs_PostCode} to {post_hs_PostCode}");
                involvedPersonToUpdateEnt.hs_PostCode = post_hs_PostCode;
            }

            // Update hs_Suburb.
            var pre_hs_Suburb = involvedPersonEnt.hs_Suburb;
            var post_hs_Suburb = Utility.GetAttrStringValue(primaryAddressEnt, "hs_suburb_householdaddress_1");
            if (HasFieldChanged(pre_hs_Suburb, post_hs_Suburb))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_Suburb changed: from {pre_hs_Suburb} to {post_hs_Suburb}");
                involvedPersonToUpdateEnt.hs_Suburb = post_hs_Suburb;
            }

            // Update hs_DateofBirthConfidence.
            var pre_hs_DateofBirthConfidence = involvedPersonEnt.hs_DateofBirthConfidence;
            var post_hs_DateofBirthConfidence = personEnt.hs_BirthDateConfidence;
            if (HasFieldChanged(pre_hs_DateofBirthConfidence, post_hs_DateofBirthConfidence))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_DateofBirthConfidence changed: from {pre_hs_DateofBirthConfidence?.Id} to {post_hs_DateofBirthConfidence?.Id}");
                involvedPersonToUpdateEnt.hs_DateofBirthConfidence = post_hs_DateofBirthConfidence;
            }

            // Update hs_Ethnicity.
            var pre_hs_Ethnicity = involvedPersonEnt.hs_Ethnicity;
            var post_hs_Ethnicity = personEnt.hs_Ethnicity;
            if (HasFieldChanged(pre_hs_Ethnicity, post_hs_Ethnicity))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_Ethnicity changed: from {pre_hs_Ethnicity?.Id} to {post_hs_Ethnicity?.Id}");
                involvedPersonToUpdateEnt.hs_Ethnicity = post_hs_Ethnicity;
            }

            // Update hs_IndigenousStatus.
            var pre_hs_IndigenousStatus = involvedPersonEnt.hs_IndigenousStatus;
            var post_hs_IndigenousStatus = personEnt.hs_IndigenousStatus;
            if (HasFieldChanged(pre_hs_IndigenousStatus, post_hs_IndigenousStatus))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_IndigenousStatus changed: from {pre_hs_IndigenousStatus?.Id} to {post_hs_IndigenousStatus?.Id}");
                involvedPersonToUpdateEnt.hs_IndigenousStatus = post_hs_IndigenousStatus;
            }

            // Update hs_PrimaryLanguage.s
            var pre_hs_PrimaryLanguage = involvedPersonEnt.hs_PrimaryLanguage;
            var post_hs_PrimaryLanguage = personEnt.hs_primarylanguagesid;
            if (HasFieldChanged(pre_hs_PrimaryLanguage, post_hs_PrimaryLanguage))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_PrimaryLanguage changed: from {pre_hs_PrimaryLanguage?.Id} to {post_hs_PrimaryLanguage?.Id}");
                involvedPersonToUpdateEnt.hs_PrimaryLanguage = post_hs_PrimaryLanguage;
            }

            // Update hs_Sex.
            var pre_hs_Sex = involvedPersonEnt.hs_Sex;
            var post_hs_Sex = personEnt.hs_sexref;
            if (HasFieldChanged(pre_hs_Sex, post_hs_Sex))
            {
                hasFieldsChanged = true;
                tracingService.Trace($"{funcName}: hs_Sex changed: from {pre_hs_Sex?.Id} to {post_hs_Sex?.Id}");
                involvedPersonToUpdateEnt.hs_Sex = post_hs_Sex;
            }

            if (hasFieldsChanged)
            {
                tracingService.Trace($"{funcName}: Updating record");
                service.Update(involvedPersonToUpdateEnt);
            }
            else
            {
                tracingService.Trace($"{funcName}: Skipping: record has no changes");
            }
        }

        /// <summary>
        /// Get the active Subject Child case (incident) records linked to the person which have an active Family case.
        /// </summary>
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
                        hs_GenderReference = sc.hs_GenderReference
                  }
                ).ToList();
            }
            return subjectChildCases;
        }

        /// <summary>
        /// Get the active Involved Person (hs_involvedperson) records for the person which have an active Family case.
        /// </summary>
        private List<hs_involvedperson> GetActiveInvolvedPersonsForPerson(IOrganizationService service, Guid personId)
        {
            List<hs_involvedperson> involvedPersons = null;
            using (var ctx = new OrganizationServiceContext(service))
            {
                involvedPersons = (
                    from ip in ctx.CreateQuery<hs_involvedperson>() // Involved Person
                    join fc in ctx.CreateQuery<Incident>() // Family case
                        on ip.hs_Case.Id equals fc.IncidentId
                    where ip.hs_Person != null && ip.hs_Person.Id == personId
                    where fc.hs_CaseScope == hs_CaseScope.Family
                    where ip.StateCode == hs_involvedpersonState.Active
                    where fc.StateCode == IncidentState.Active
                    orderby ip.CreatedOn
                    select new hs_involvedperson
                    {
                        Id = ip.Id,
                        hs_name = ip.hs_name,
                        hs_preferredname = ip.hs_preferredname,
                        hs_Case = ip.hs_Case,
                        hs_personid = ip.hs_personid,
                        hs_Address = ip.hs_Address,
                        hs_DateofBirth = ip.hs_DateofBirth,
                        hs_EstimatedAge = ip.hs_EstimatedAge,
                        hs_PostCode = ip.hs_PostCode,
                        hs_Suburb = ip.hs_Suburb,
                        hs_DateofBirthConfidence = ip.hs_DateofBirthConfidence,
                        hs_Ethnicity = ip.hs_Ethnicity,
                        hs_IndigenousStatus = ip.hs_IndigenousStatus,
                        hs_PrimaryLanguage = ip.hs_PrimaryLanguage,
                        hs_Sex = ip.hs_Sex
                    }
                ).ToList();
            }
            return involvedPersons;

            /* Debug: FetchXML equivalent:
                // 717710000 = Family
                <fetch distinct='true'>
                  <entity name='hs_involvedperson'>
                    <attribute name='hs_involvedpersonid' />
                    <attribute name='hs_name' />
                    <attribute name='hs_preferredname' />
                    <attribute name='hs_case' />
                    <attribute name='hs_personid' />
                    <attribute name='hs_address' />
                    <attribute name='hs_dateofbirth' />
                    <attribute name='hs_estimatedage' />
                    <attribute name='hs_postcode' />
                    <attribute name='hs_suburb' />
                    <attribute name='hs_dateofbirthconfidence' />
                    <attribute name='hs_ethnicity' />
                    <attribute name='hs_indigenousstatus' />
                    <attribute name='hs_primarylanguage' />
                    <attribute name='hs_sex' />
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
                      <condition attribute='hs_person' operator='eq' value='<PERSONID>"'/>
                      <condition attribute='statecode' operator='eq' value='0' />
                    </filter>
                  </entity>
                </fetch>
            */
        }

        /// <summary>
        /// Check if there is a real change to any of these person fields:
        ///     hs_childsafetyservicecentre
        ///     hs_indigenousstatus
        ///     hs_currenteducationcentre
        ///     hs_currentscansubjectcase
        ///     hs_birthdate
        ///     hs_birthdateconfidence
        ///     hs_estimatedage
        ///     hs_ethnicity
        ///     firstname
        ///     fullname
        ///     lastname
        ///     hs_personid
        ///     hs_primaryaddress
        ///     hs_primarylanguagesid
        ///     hs_sexref
        ///     hs_supportlevels
        /// </summary>
        /// <returns>true if there is a real change</returns>
        private bool CheckPersonHasChanged(ITracingService tracingService,
            Contact personPreImageEnt, Contact personPostImageEnt)
        {
            const string funcName = nameof(SyncPersonDetailsToSubjectChildAndInvolvedPerson);
            bool fieldsHaveChanged = false;

            if (HasFieldChanged(personPreImageEnt.hs_supportlevels, personPostImageEnt.hs_supportlevels))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_supportlevels changed: from {personPreImageEnt.hs_supportlevels} to {personPostImageEnt.hs_supportlevels}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_CurrentSCANSubjectCase, personPostImageEnt.hs_CurrentSCANSubjectCase))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_CurrentSCANSubjectCase changed: from {personPreImageEnt.hs_CurrentSCANSubjectCase?.Id} to {personPostImageEnt.hs_CurrentSCANSubjectCase?.Id}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_EstimatedAge, personPostImageEnt.hs_EstimatedAge))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_EstimatedAge changed: from {personPreImageEnt.hs_EstimatedAge} to {personPostImageEnt.hs_EstimatedAge}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_Birthdate, personPostImageEnt.hs_Birthdate))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_Birthdate changed: from {personPreImageEnt.hs_Birthdate} to {personPostImageEnt.hs_Birthdate}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_PersonID, personPostImageEnt.hs_PersonID))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_PersonID changed: from {personPreImageEnt.hs_PersonID} to {personPostImageEnt.hs_PersonID}");
            }

            if (HasFieldChanged(personPreImageEnt.FirstName, personPostImageEnt.FirstName))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: FirstName changed: from {personPreImageEnt.FirstName} to {personPostImageEnt.FirstName}");
            }

            if (HasFieldChanged(personPreImageEnt.FullName, personPostImageEnt.FullName))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: FullName changed: from {personPreImageEnt.FullName} to {personPostImageEnt.FullName}");
            }

            if (HasFieldChanged(personPreImageEnt.LastName, personPostImageEnt.LastName))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: LastName changed: from {personPreImageEnt.LastName} to {personPostImageEnt.LastName}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_ChildSafetyServiceCentre, personPostImageEnt.hs_ChildSafetyServiceCentre))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_ChildSafetyServiceCentre changed: from {personPreImageEnt.hs_ChildSafetyServiceCentre?.Id} to {personPostImageEnt.hs_ChildSafetyServiceCentre?.Id}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_BirthDateConfidence, personPostImageEnt.hs_BirthDateConfidence))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_BirthDateConfidence changed: from {personPreImageEnt.hs_BirthDateConfidence} to {personPostImageEnt.hs_BirthDateConfidence}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_Ethnicity, personPostImageEnt.hs_Ethnicity))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_Ethnicity changed: from {personPreImageEnt.hs_Ethnicity?.Id} to {personPostImageEnt.hs_Ethnicity?.Id}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_IndigenousStatus, personPostImageEnt.hs_IndigenousStatus))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_IndigenousStatus changed: from {personPreImageEnt.hs_IndigenousStatus?.Id} to {personPostImageEnt.hs_IndigenousStatus?.Id}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_PrimaryAddress, personPostImageEnt.hs_PrimaryAddress))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_PrimaryAddress changed: from {personPreImageEnt.hs_PrimaryAddress?.Id} to {personPostImageEnt.hs_PrimaryAddress?.Id}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_primarylanguagesid, personPostImageEnt.hs_primarylanguagesid))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_primarylanguagesid changed: from {personPreImageEnt.hs_primarylanguagesid?.Id} to {personPostImageEnt.hs_primarylanguagesid?.Id}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_CurrentEducationCentre, personPostImageEnt.hs_CurrentEducationCentre))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_CurrentEducationCentre changed: from {personPreImageEnt.hs_CurrentEducationCentre?.Id} to {personPostImageEnt.hs_CurrentEducationCentre?.Id}");
            }

            if (HasFieldChanged(personPreImageEnt.hs_sexref, personPostImageEnt.hs_sexref))
            {
                fieldsHaveChanged = true;
                tracingService.Trace($"{funcName}: hs_sexref changed: from {personPreImageEnt.hs_sexref?.Id} to {personPostImageEnt.hs_sexref?.Id}");
            }

            return fieldsHaveChanged;
        }

        private static bool HasFieldChanged(EntityReference val1, EntityReference val2)
        {
            return ((val1 != null && !val1.Id.Equals(val2?.Id)) ||
                    (val2 != null && !val2.Id.Equals(val1?.Id)));
        }

        private static bool HasFieldChanged(DateTime? val1, DateTime? val2)
        {
            return ((val1 != null && !val1.Equals(val2)) ||
                    (val2 != null && !val2.Equals(val1)));
        }

        private static bool HasFieldChanged(string val1, string val2)
        {
            return ((val1 != null && !val1.Equals(val2)) ||
                    (val2 != null && !val2.Equals(val1)));
        }
    }
}