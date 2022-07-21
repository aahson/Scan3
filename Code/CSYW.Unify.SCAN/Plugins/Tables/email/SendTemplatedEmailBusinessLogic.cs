using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.Xrm.Sdk;
using Microsoft.Crm.Sdk.Messages;
using System.Runtime.Serialization;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Client;
using System.Runtime.Serialization.Json;
using System.IO;
using System.Text;

namespace CSYW.Unify.SCAN.Plugins.Tables.email
{
    /// <summary>
    /// Generic business class to send an email using a D365 email template. 
    /// 
    /// See:
    ///     ActivityParty table https://docs.microsoft.com/en-us/power-apps/developer/data-platform/activityparty-entity
    ///     Sample: Send an email https://docs.microsoft.com/en-us/power-apps/developer/data-platform/org-service/samples/send-email
    ///     Sample: Send an email using a template https://docs.microsoft.com/en-us/power-apps/developer/data-platform/org-service/samples/send-email-template
    ///
    /// Tip: For email templates using a custom entity use the global template (Category = User) and then use this for the dynamic text:
    ///     single line of text : {!EntityLogicalName: FieldLogicalName; Default Text}
    ///     Date: { !new_loan:new_approvaldate / @date; }
    ///     Time: { !new_loan:new_approvaldate / @time; }
    ///     Lookup: as we did above
    ///     Optionset : { !new_loan:new_loantype / @name; }
    /// </summary>
    public class SendTemplatedEmailBusinessLogic
    {
        private readonly IPluginExecutionContext context;
        private readonly IOrganizationService service;
        private readonly ITracingService tracingService;

        /// <summary>
        /// Constructor for the generic email. 
        /// </summary>
        /// <param name="service">This should be the user service not org (admin) service else the tracking token on the end of the 
        ///     email subjects will not be updated properly, e.g. they will always be 'XXXX CRM:0000001' not a rolling number like 'XXXX CRM:0435001'
        /// </param>
        /// </summary>
        public SendTemplatedEmailBusinessLogic(
            IPluginExecutionContext context,
            IOrganizationService service,
            ITracingService tracingService)
        {
            this.context = context;
            this.service = service;
            this.tracingService = tracingService;
        }

        /// <summary>
        /// Sends an email using the specified template.
        /// </summary>
        /// <param name="templateId">The email's regarding object,  e.g. '/incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)' of a Case.</param>
        /// <param name="regarding">The email's regarding object,  e.g. '/incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)' of a Case.</param>
        /// <param name="sender">The email sender, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1)' for a user.</param>
        /// <param name="toRecipient">The TO email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'</param>
        /// <param name="ccRecipient">The CC email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'</param>
        /// <param name="bccRecipient">The BCC email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'</param>
        /// <param name="mailMerge">The tokens and their values to substitute in the email template, e.g. 
        ///     { "tokens": [
        ///     	{ "token": "#TotalCost#", "valStr": "182.50" },                                       
        ///     	{ "token": "#SCAN_TEAM_NAME#", "valStr": "Cairns SCAN" }         ] }  
        /// </param>
        /// <param name="useSharedMailbox">Indicates if it should look for shared mailboxes on the email recipients. Defaults to false.</param>
        /// <returns>The generated email guid.</returns>
        public Guid? SendEmail(
            Guid templateId,
            string regarding,
            string sender,
            string toRecipient,
            string ccRecipient,
            string bccRecipient,
            //string target, // Future functionality
            string mailMerge,
            bool useSharedMailbox)
        { 

            ////////////////////////////////
            /// Mandatory parameter check

            if (templateId == default)
            {
                tracingService.Trace($"Skipping because no email template was specified");
                throw new ArgumentException($"No email template was specified");
            }

            if (String.IsNullOrWhiteSpace(sender))
            {
                tracingService.Trace($"Skipping because no sender was specified");
                return null; // Nothing to do. 
            }

            if (String.IsNullOrWhiteSpace(toRecipient) && String.IsNullOrWhiteSpace(ccRecipient) && String.IsNullOrWhiteSpace(bccRecipient))
            {
                tracingService.Trace($"Skipping because no email recipients were specified");
                return null; // Nothing to do. 
            }

            ////////////////////////////////
            /// Get the email template
            
            // Find the email template with the matching templateId.
            var emailTemplateEnt = GetTemplate(templateId); // Search 'template' entity.
            if (emailTemplateEnt == null)
            {
                tracingService.Trace($"Could not find email template for {templateId}");
                throw new ArgumentException($"Cannot find Email Template for {templateId}");
            }
            tracingService.Trace($"Found email template for {templateId}: templatetypecode = {emailTemplateEnt?.TemplateTypeCode}, title = {emailTemplateEnt?.Title}");

            ////////////////////////////////
            /// Get the regarding object

            // Get the regarding object's Entity Reference.
            // The regardingObjectEntRef.LogicalName is likely to be same as templatetypecode, e.g. "incident" for Case.
            var regardingObjectEntRef = GetEntityReferenceForRegardingObject(regarding);
            if (!String.IsNullOrWhiteSpace(regarding) && 
                (regardingObjectEntRef == null || regardingObjectEntRef.LogicalName == null || regardingObjectEntRef.Id == null || regardingObjectEntRef.Id == default))
            {
                throw new ArgumentException($"Invalid format for Regarding {regarding}");
            }
            
            ////////////////////////////////
            /// Get email record to create

            var emailEnt = GetEmailInstantiatedFromTemplate(emailTemplateEnt, regardingObjectEntRef); // Note: the email record hasn't been created in the db yet.
            //Entity emailEnt = GetEmailFromTemplate(emailTemplateEnt); // TODO: check if this required. Does GetEmailInstantiatedFromTemplate handle null object types and object ids?

            if (emailEnt != null && regardingObjectEntRef != null)
            {
                // Note: If the RegardingObjectId field is being set to an entity that doesn't have Activities enabled then the step later on to create the email entity
                // will fail with a "Creating Entity with an invalid parent. Entity: Email, ReferencingAttribute:regardingobjectid" error.
                // See https://kb.xpertdoc.com/display/trouble/Error-+Creating+Entity+with+an+invalid+parent.+Entity%3A+Email.
                tracingService.Trace($"Setting email Regarding Object to {regardingObjectEntRef.LogicalName}({regardingObjectEntRef.Id})");
                emailEnt.RegardingObjectId = regardingObjectEntRef; // Set the email's Regarding Object.
            }

            ////////////////////////////////
            /// Set the from, to, cc & bcc email fields.
            
            // Convert the email lists (odata csv format) into Entity References and remove duplicates.
            var senderActivityParties = ConvertOdataToActivityParties(sender);
            var toRecipientActivityParties = ConvertOdataToActivityParties(toRecipient);
            var ccRecipientActivityParties = ConvertOdataToActivityParties(ccRecipient);
            var bccRecipientActivityParties = ConvertOdataToActivityParties(bccRecipient);
            //if (!String.IsNullOrWhiteSpace(target)) {  ... } // TODO: Implement this nice-to-have. Note: if a target is set then it trumps the activity parties above.

            // Process the email recipients, e.g. remove persons flagged as Do Not Email and use Shared Mailboxes if a person has one.
            ProcessEmailRecipients(toRecipientActivityParties, useSharedMailbox);
            ProcessEmailRecipients(ccRecipientActivityParties, useSharedMailbox);
            ProcessEmailRecipients(bccRecipientActivityParties, useSharedMailbox);

            // Set the corresponding email fields.
            SetEmailField(emailEnt, Email.Fields.From, senderActivityParties);
            SetEmailField(emailEnt, Email.Fields.To, toRecipientActivityParties);
            SetEmailField(emailEnt, Email.Fields.Cc, ccRecipientActivityParties);
            SetEmailField(emailEnt, Email.Fields.Bcc, bccRecipientActivityParties);

            // Check if there are still email recipents after the filtering, e.g. after removal of duplicates, Do Not Email persons & persons with no email address. 
            if (emailEnt[Email.Fields.To] == null && emailEnt[Email.Fields.Cc] == null && emailEnt[Email.Fields.Bcc] == null)
            {
                tracingService.Trace($"Skipping because no valid email recipients were found");
                // TODO: add another plugin action output parameter so the reason for the skip can be sent back to cloud flow.
                return null; // Nothing to do. 
            }

            ////////////////////////////////
            /// Mail merge

            if (!String.IsNullOrWhiteSpace(mailMerge))
            {
                var replacementTokens = MailMergeDeserializer(mailMerge);
                MailMerge(emailEnt, replacementTokens);
            }

            ////////////////////////////////
            /// Create email db record

            emailEnt.OwnerId = new EntityReference("systemuser", context.UserId);

            tracingService.Trace($"Creating email record");  
            Guid emailId = service.Create(emailEnt);
            tracingService.Trace($"Created email record {emailId}");

            // CreateActivityMimeAttachments(emailTemplateEnt, emailEnt, attachments, allowDuplicateAttachments, onlyUseAttachmentsInTemplate); // Nice to have.

            ////////////////////////////////
            /// Send the email

            SendEmail(emailId);
            
            return emailId;
        }

        /// <summary>
        /// Send out the email using the specified email db record.
        /// </summary>
        private void SendEmail(Guid emailId)
        {
            tracingService.Trace($"Sending email with id {emailId}");

            SendEmailRequest sendEmailreq = new SendEmailRequest
            {
                EmailId = emailId,
                TrackingToken = "",
                IssueSend = true
            };

            service.Execute(sendEmailreq);

            tracingService.Trace($"Email sent");
        }

        /// <summary>
        /// Process the email recipients, e.g. remove persons flagged as Do Not Email and use Shared Mailboxes if a person has one.
        /// <paramref name="useSharedMailbox">If the activity party is a person and this flag is true then 
        ///     use the person's share mailboxes instead of their normal email address, i.e. remove the person from the
        ///     email recipients then add the person's shared mailboxes.</paramref>
        /// </summary>
        void ProcessEmailRecipients(List<Entity> activityPartyEnts, bool useSharedMailbox)
        {
            if (activityPartyEnts == null || activityPartyEnts.Count == 0) return; // Nothing to do.
            
            tracingService.Trace($"Processing {activityPartyEnts?.Count} email recipients. useSharedMailbox = {useSharedMailbox}");

            foreach (var activityPartyEnt in activityPartyEnts.ToList()) // Uses a copy of the list- allows for removals.
            { 
                var party = activityPartyEnt.Contains("partyid") ? activityPartyEnt.GetAttributeValue<EntityReference>("partyid") : null;
                var logicalName = party?.LogicalName;
                tracingService.Trace($"Processing email recipient {logicalName}({party?.Id})");

                if (logicalName == null || party == null) continue; // Unlikely

                if (logicalName == "contact") // Is a person.
                {
                    var personEnt = GetPerson(party.Id); // Read the person (contact) record.
                    if (personEnt == null) throw new ArgumentException($"Cannot find person record for {party.Id}");

                    var doNotEmail = personEnt.DoNotEMail ?? false;
                    tracingService.Trace($"Is a person email recipient: fullName = {personEnt.FullName}, doNotEmail = {doNotEmail}");

                    if (doNotEmail) // Person flagged as not to be sent emails.
                    {
                        tracingService.Trace($"Person is flagged as Do Not Email so excluding them from the email recipients");
                        activityPartyEnts.Remove(activityPartyEnt); // Remove the person from the email recipients.
                        continue; // Skip.
                    }
                     
                    // Check for shared mailboxes. 
                    // If a person has a shared mailbox then use that instead of their normal email address.
                    // Currently this plugin only supports shared mailboxes linked to person records.
                    if (useSharedMailbox)
                    {
                        var sharedMailBoxEnts = GetSharedMailBoxesForPerson(party.Id);
                        tracingService.Trace($"Found {sharedMailBoxEnts?.Count ?? 0} shared mailboxes for the person");

                        int sharedMailBoxesAdded = 0;
                        if (sharedMailBoxEnts != null && sharedMailBoxEnts.Count > 0) // Person has shared mailboxes.
                        {
                            // Add the person's shared mailboxes to the email list.
                            foreach (var sharedMailBoxEnt in sharedMailBoxEnts)
                            {
                                if (sharedMailBoxEnt?.hs_Queue != null)
                                {
                                    tracingService.Trace($"Adding queue from Shared Mailbox {sharedMailBoxEnt.hs_Name} ({sharedMailBoxEnt.Id}) to email recipients: queue = {sharedMailBoxEnt.hs_Queue.Name} ({sharedMailBoxEnt.hs_Queue.Id})");

                                    // Add a new activityparty to the list.
                                    Entity newActivityPartyEnt = new Entity("activityparty");
                                    newActivityPartyEnt["partyid"] = sharedMailBoxEnt.hs_Queue;
                                    activityPartyEnts.Add(newActivityPartyEnt);

                                    sharedMailBoxesAdded++;
                                }
                            }
                        }

                        // Remove the person's normal email adddress from the email list if their shared mailbox was added.
                        if (sharedMailBoxesAdded > 0)
                        {
                            tracingService.Trace($"Person had {sharedMailBoxesAdded} shared mailboxes added so removing their normal email address from the email recipients");
                            activityPartyEnts.Remove(activityPartyEnt); // Remove the person from the email recipients.
                            continue; // Nothing else to do for this email address.
                        }
                    }

                    // Check the person has an email address (emailaddress1). If they do not then
                    // remove the person from the email list to prevent the error message "Could not find email address for recipient of type 'Contact' with ID 'xxxx'"
                    if (String.IsNullOrWhiteSpace(personEnt.EMailAddress1))
                    {
                        tracingService.Trace($"Person has no email address (emailaddress1) so excluding them from the email recipients");
                        activityPartyEnts.Remove(activityPartyEnt); // Remove the person from the email recipients.
                        continue; // Skip.                       
                    }
                }
//              else if (logicalName == "systemuser") // Is a user.
//              {
//                  // There are currently no special requirements for users.
//              }
            }
        }

        /// <summary>
        /// Sets the email field with the activities parties.
        /// </summary>
        private void SetEmailField(Email emailEnt, string fieldName, List<Entity> activityPartyEnts)
        {
            if (activityPartyEnts == null || activityPartyEnts.Count == 0)
            {
                tracingService.Trace($"Setting '{fieldName}' field to null");
                emailEnt[fieldName] = null;
            }
            else
            {
                var entRefs = String.Join(", ", activityPartyEnts.Select(p =>  // User friendly format.
                        !p.Contains("partyid") ? null :
                        $"{p.GetAttributeValue<EntityReference>("partyid").LogicalName}({p.GetAttributeValue<EntityReference>("partyid").Id})"));
                tracingService.Trace($"Setting '{fieldName}' field to {entRefs}");

                emailEnt[fieldName] = new EntityCollection(activityPartyEnts);
            }
        }

        /// <summary>
        /// Converts the regarding object odata string into an Entity Reference, e.g.
        /// "/incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)" -> "incident" and "2c5561d2-8cb5-4102-b687-7ecacb6125d7".
        ///
        /// The entity collection name in the odata is converted to its logical name, e.g. "incidents" -> "incident".
        /// </summary>
        private EntityReference GetEntityReferenceForRegardingObject(string regardingObject)
        {
            if (String.IsNullOrWhiteSpace(regardingObject)) return null; // Nothing to do.

            var entityReferences = ConvertOdataToEntityReferences(regardingObject);
            tracingService.Trace($"Found {entityReferences?.Count ?? 0} unique entity references in Regarding Object {regardingObject}");

            EntityReference entRef = null;
            if (entityReferences != null && entityReferences.Count > 0)
            {
                entRef = entityReferences[0];
                tracingService.Trace($"Regarding Object: {entRef?.LogicalName}({entRef?.Id}");
            }
            return entRef;
        }

        /// <summary>
        /// Converts a comma separated odata list to list of ActivityParty and remove duplicates.
        /// <paramref name="odata">For example, "systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)"</paramref>
        /// </summary>
        private List<Entity> ConvertOdataToActivityParties(string odata)
        {
            if (string.IsNullOrWhiteSpace(odata)) return null;

            var entityReferences = ConvertOdataToEntityReferences(odata);
            tracingService.Trace($"Found {entityReferences?.Count ?? 0} unique entity references in odata {odata}");

            if (entityReferences == null) return null; // Nothing to do.

            var activityPartyEnts = new List<Entity>();
            foreach (var entityReference in entityReferences)
            {
                Entity activityPartyEnt = new Entity("activityparty");
                activityPartyEnt["partyid"] = entityReference;
                activityPartyEnts.Add(activityPartyEnt);
            }
            return activityPartyEnts; 
        }

        /// <summary>
        /// Converts a comma separated odata list to list or a list of EntityReferences.
        /// <paramref name="odata">For example, "systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)"</paramref>
        /// </summary>
        private List<EntityReference> ConvertOdataToEntityReferences(string odata)
        {
            if (String.IsNullOrWhiteSpace(odata)) return null; // Nothing to do.

            var odataObjs = ParseOdataObjects(odata);
            tracingService.Trace($"Found {odataObjs?.Count ?? 0} unique objects in odata {odata}");

            if (odataObjs == null || odataObjs.Count == 0) return null; // Nothing to do.

            List<EntityReference> entityReferences = new List<EntityReference>();
            foreach (var odataObj in odataObjs)
            {
                entityReferences.Add(new EntityReference(logicalName: odataObj.Value, id: odataObj.Key));
            }
            return entityReferences;
        }

        /// <summary>
        /// Converts a comma separated odata list to a map. It maps the entity logical name to the entity id.
        /// <paramref name="odatas">For example, "systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)"</paramref>
        /// </summary>
        private Dictionary<Guid, string> ParseOdataObjects(string odatas)
        {
            char[] odataDelimiters = { '/', '(', ')' };
            char[] csvDelimiters = { ',' };
            var map = new Dictionary<Guid, string>();

            if (String.IsNullOrWhiteSpace(odatas)) return map; // Nothing to do.

            tracingService.Trace($"Parsing odataObj {odatas}");

            if (odatas.Length < 40) return map; // Cannot be parsed. Guid length is 36 chars only.

            var splits = odatas.Trim().Split(csvDelimiters, StringSplitOptions.RemoveEmptyEntries);
            tracingService.Trace($"Found {splits?.Length} splits");
            foreach (var odataStr in splits)
            {
                // "incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)" -> ["incidents", "2c5561d2-8cb5-4102-b687-7ecacb6125d7"]            
                var odataSplit = odataStr.Trim().Split(odataDelimiters, StringSplitOptions.RemoveEmptyEntries);

                if (odataSplit.Length >= 2) // Should be 2.
                {
                    var objectTypeStr = odataSplit[0]; // e.g. "incidents" 
                    var objectIdStr = odataSplit[1];   // e.g. "2c5561d2-8cb5-4102-b687-7ecacb6125d7"
                    if (!string.IsNullOrWhiteSpace(objectTypeStr)) // has an object type.
                    {
                        objectTypeStr = objectTypeStr.Trim();
                        var objectType = GetEntityLogicalNameFromCollectionName(objectTypeStr); // e.g. "incidents" -> "incident"
                        if (String.IsNullOrWhiteSpace(objectType))  // Fail if a logical name could not be found.
                            throw new ArgumentException($"Invalid entity collection name {objectTypeStr} in {odatas}");

                        if (String.IsNullOrWhiteSpace(objectIdStr) || !Guid.TryParse(objectIdStr.Trim(), out Guid objectIdParsed))  // Fail if a guid dound not be found.
                            throw new ArgumentException($"Invalid guid in {odatas}");

                        if (map.ContainsKey(objectIdParsed)) tracingService.Trace($"Skipping duplicate {odataStr}"); // Prevent duplicates.
                        else map.Add(objectIdParsed, objectType);
                    }
                }
            }

            return map;
        }

        /// <summary>
        /// Instantiates an email record from the email template. 
        /// The record is not created in database. 
        /// </summary>
        private Email GetEmailInstantiatedFromTemplate(Entity template, EntityReference objectEntRef)
        {
            tracingService.Trace($"Instantiating email template {template?.Id} for object {objectEntRef?.LogicalName}({objectEntRef?.Id})");

            // Instantiate the email template.
            var instantiateTemplateRequest = new InstantiateTemplateRequest();
            instantiateTemplateRequest.TemplateId = template.Id;
            if (objectEntRef != null) instantiateTemplateRequest.ObjectId = objectEntRef.Id;  // e.g. a guid for a user.
            if (objectEntRef != null) instantiateTemplateRequest.ObjectType = objectEntRef.LogicalName; // e.g. "systemuser".
            var instantiateTemplateResponse = service.Execute(instantiateTemplateRequest) as InstantiateTemplateResponse;

            // Get the resulting email details.
            Email email = null;
            if (instantiateTemplateResponse?.EntityCollection?.Entities == null || instantiateTemplateResponse.EntityCollection.Entities.Count == 0)
            {
                tracingService.Trace($"Cannot instantiate email template");
                throw new ArgumentException($"Cannot instantiate email template with id {template.Id}");
            }
            else
            {
                email = instantiateTemplateResponse.EntityCollection.Entities[0].ToEntity<Email>();
                // Note: it's not in a db record yet so email.id is not set.

                tracingService.Trace($"Instantiated email template: email.Subject = {email.Subject}");
            }

            return email;
        }

        /// <summary>
        /// Deserialises the mail merge json.
        /// </summary>
        /// <param name="mailMergeJson">The token substitutions in a json format, e.g
        ///    { "Tokens": [ { "Token": "#TotalCost#", "ValStr": "182.15" }, { "Token": "#CompanyName#", "ValStr": "ACME" } ] }
        ///  </param>
        /// <returns>The deserialised content.</returns>
        private MailMerge MailMergeDeserializer(string mailMergeJson)
        {
            // Orginal code used "JsonSerializer.Deserialize<Dictionary<string, string>>(mailMergeJson)" but
            // hit problems with the deployed version of System.Text.Json.

            if (string.IsNullOrWhiteSpace(mailMergeJson)) return null; // Nothing to do.

            //return Extensions.EntityExtensions.Deserialize<MailMerge>(mailMergeJson);

            var serializer = new DataContractJsonSerializer(typeof(MailMerge));
            using (var memoryStream = new MemoryStream(Encoding.UTF8.GetBytes(mailMergeJson)))
            {
                var dataContract = (MailMerge)serializer.ReadObject(memoryStream);
                return dataContract;
            }
        }

        /// <summary>
        /// Mail merge into the email's subject and body. 
        /// Uses token replacement, i.e. does a search & replace using the specified tokens and values.
        /// </summary>
        /// <param name="emailEnt">The email to update</param>
        /// <param name="replacementTokens">e.g. '#TotalCost#' -> '182.15'and '#CompanyName#' -> 'ACME'</param>
        private void MailMerge(Entity emailEnt, MailMerge replacementTokens)
        {
            if (replacementTokens == null || replacementTokens.tokens == null || replacementTokens.tokens.Length == 0)
                return; // Nothing to do.

            var subject = emailEnt["subject"] as string;
            var description = emailEnt["description"] as string;
            
            // Update tokens in email subject.
            tracingService.Trace("Updating tokens in email subject");
            subject = ReplaceTokens(subject, replacementTokens);

            // Update tokens in email body.
            tracingService.Trace("Updating tokens in email description (body)");
            description = ReplaceTokens(description, replacementTokens);

            emailEnt["subject"] = subject;
            emailEnt["description"] = description;
        }

        /// <summary>
        /// Gets the db record for the specified person.
        /// </summary>
        /// <param name="contactId">The person id to search on</param>
        /// <returns>Record with the following fields populated: Id, FullName and DoNotEMail</returns>
        private Contact GetPerson(Guid contactId)
        {
            Contact contact = null;
            using (var ctx = new OrganizationServiceContext(service))
            {
                contact = (
                    from q in ctx.CreateQuery<Contact>()
                    where q.Id == contactId
                    select new Contact(new
                    {
                        Id = q.Id,
                        FullName = q.FullName,
                        DoNotEMail = q.DoNotEMail,
                        EMailAddress1 = q.EMailAddress1
                    })
                ).ToList().FirstOrDefault();
            }
            return contact;
        }

        /// <summary>
        /// Gets the db records for the Shared Mailboxes linked to the person.
        /// </summary>
        /// <param name="contactId">The person id to search on</param>
        /// <returns>Records with the following fields populated: Id, hs_Name and hs_Queue</returns>
        private List<hs_SharedMailboxLink> GetSharedMailBoxesForPerson(Guid contactId)
        {
            List<hs_SharedMailboxLink> sharedMailBoxes = null;
            using (var ctx = new OrganizationServiceContext(service))
            {
                List<hs_SharedMailboxLink> sharedMailBoxes1 = (
                    from q in ctx.CreateQuery<hs_SharedMailboxLink>() where
                    q.hs_Person.Id == contactId &&      // Matches the person
                    q.StateCode == 0                    // Is active
                    orderby q.hs_Name                   // Sort by Shared MailBox name.
                    select new hs_SharedMailboxLink
                    {
                        Id = q.Id,
                        hs_Name = q.hs_Name,
                        hs_Queue = q.hs_Queue
                    }
                ).ToList();
            }
            return sharedMailBoxes;
        }

        /// <summary>
        /// Maps an entity's collection name to its logical name, e.g. "incidents" -> "incident".
        /// </summary>
        private string GetEntityLogicalNameFromCollectionName(string collectionName)
        {
            string logicalName = null;
            using (var ctx = new OrganizationServiceContext(service))
            {
                logicalName = (  
                    from q in ctx.CreateQuery<Entity_Ent>()
                    where q.CollectionName == collectionName // Not to be confused with the OOTB LogicalCollectionName field.
                    select q.LogicalName1  // Not to be confused with the OOTB LogicalName field.
                ).FirstOrDefault();
            }
            return logicalName;
        }

        /// <summary>
        /// Gets the Template db record with the specified id.
        /// </summary>
        /// <param name="templateid">The template id to search on</param>
        /// <returns>Record with the following fields populated: Id, TemplateTypeCode, Title, Subject and Body</returns>       
        private Template GetTemplate(Guid templateid)
        {
            Template template = null;
            using (var ctx = new OrganizationServiceContext(service))
            {
                template = (
                    from q in ctx.CreateQuery<Template>()
                    where q.Id == templateid
                    select new Template
                    {
                        Id = q.Id,
                        TemplateTypeCode = q.TemplateTypeCode,
                        Title = q.Title, 
                        Subject = q.Subject,
                        Body = q.Body
                    }
                ).ToList().FirstOrDefault();
            }
            return template;
        }

        /// <summary>
        /// Simple token replacement into the specified content.
        /// </summary>
        /// <returns>The content with token replacement</returns>
        private string ReplaceTokens(string content, MailMerge tokens)
        {
            if (String.IsNullOrWhiteSpace(content) || tokens == null || tokens.tokens.Length == 0) return content; // Nothing to do.

            foreach (var token in tokens.tokens)
            {
                if (!String.IsNullOrWhiteSpace(token.token) && content.Contains(token.token))
                {
                    tracingService.Trace($"Replacing token {token.token} with {token.valStr}");
                    content = content.Replace(token.token, token.valStr);
                }
            }
            return content;
        }

        /*
        private Entity GetEmailFromTemplate(Entity template)
        {
            tracingService.Trace($"Instantiating email template {template}");

            Entity email = new Entity("email");
            email["subject"] = template.Contains("subject") ? template.GetAttributeValue<string>("subject") : null;
            email["description"] = template.Contains("body") ? template.GetAttributeValue<string>("body") : null;
            return email;
        }
        */

        /* Commented out because it's not required if an email has been instantiated from a template. 
        /// <summary>
        /// Get the actual subject/boby from the template xml, i.e. from template.subject or template.boby. 
        /// </summary>
        /// <param name="content">For example, content from template.subject or template.boby</param>
        /// <param name="attributeName"></param>
        /// <returns>For example, <![CDATA[<div>...</div>]]></returns>
        private static string UnwrapperEmailTemplateXml(string content)
        {
            var data = string.Empty;
            if (!string.IsNullOrEmpty(content))
            {
                XDocument document = XDocument.Parse(content);

                // Get the xml element with the attribute "match", e.g. <xsl:template match=""/data"">...</xsl>
                XElement element = document.Descendants().Where(ele => ele.Attributes().Any(attr => attr.Name == "match")).FirstOrDefault();
                if (element != null) data = element.Value; // e.g. <![CDATA[<div>...</div>]]>
            }
            return data;
        }
        */
    }

    /// <summary>
    /// Holds the deserialised mail merge token replacements.
    /// </summary>
    [DataContract]
    public class MailMerge
    {
        [DataMember(Name = "tokens")]
        public Token[] tokens;
    }

    [DataContract(Name = "token")]
    public class Token
    {
        [DataMember(Name = "token")]
        public string token;

        [DataMember(Name = "valStr")]
        public string valStr;
    }

}
