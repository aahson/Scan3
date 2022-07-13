using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;
using System.Xml.Linq;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Crm.Sdk.Messages;

namespace CSYW.Unify.SCAN.Plugins.Tables.email
{
    /// <summary>
    /// Generic business class to send an email using a D365 email template. 
    /// 
    /// IN Parameters:
    ///     templateId
    ///         The email template guid, e.g. '77170a20-f7e6-ec11-bb3d-0022481800c1' for 'Send Email - Notify Approver and Referrer of SCAN Rejection'.
    /// 
    ///     regarding
    ///         The email's regarding object,  e.g. '/incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)' of a Case.
    ///         
    ///     sender
    ///         The email sender, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1)' for a user.
    /// 
    ///     toRecipient
    ///         The TO email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'
    /// 
    ///     ccRecipient
    ///         The CC email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'
    /// 
    ///     bccRecipient
    ///         The BCC email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'
    /// 
    ///     target      (future functionality)
    ///         The sender and recipients, e.g. '{'email_activity_parties': ...}'.
    ///         If this is set then the Sender and *Recipient arguments are ignored.
    /// 
    ///     mailMerge
    ///         The tokens and their values to substitute in the email template, e.g. '{{'#TotalCost#', '182.15'}, {'#CompanyName#', 'ACME'}}'.
    ///         
    ///     useSharedMailbox
    ///         Indicates if it should look for shared mailboxes on the email recipients. Defaults to false.
    ///         
    /// OUT Parameters:
    ///    emailId
    ///         The generated email guid.
    /// See
    ///     ActivityParty table https://docs.microsoft.com/en-us/power-apps/developer/data-platform/activityparty-entity
    //      Sample: Send an email https://docs.microsoft.com/en-us/power-apps/developer/data-platform/org-service/samples/send-email
    //      Sample: Send an email using a template https://docs.microsoft.com/en-us/power-apps/developer/data-platform/org-service/samples/send-email-template
    /// </summary>
    public class SendTemplatedEmailBusinessLogic
    {
        private IOrganizationService service;
        private IOrganizationService adminService;
        private ITracingService tracingService;
        private Guid templateId;
        private string sender;
        private string toRecipient;
        private string ccRecipient;
        private string bccRecipient;
        //private string target;
        private string regarding;
        private string mailMerge;
        private bool useSharedMailbox;

        public SendTemplatedEmailBusinessLogic(
            IOrganizationService adminService,
            IOrganizationService service,
            ITracingService tracingService,
            Guid templateId,
            string regarding,
            string sender,
            string toRecipient,
            string ccRecipient,
            string bccRecipient,
            //string target,
            string mailMerge,
            bool useSharedMailbox)
        {
            this.adminService = adminService;
            this.service = service;
            this.tracingService = tracingService;

            this.templateId = templateId;
            this.regarding = regarding;
            this.sender = sender;
            this.toRecipient = toRecipient;
            this.ccRecipient = ccRecipient;
            this.bccRecipient = bccRecipient;
            //this.target = target;      
            this.mailMerge = mailMerge;
            this.useSharedMailbox = useSharedMailbox;
        }

        public Guid? SendEmail()
        {
            ////////////////////////////////
            /// Mandatory parameter check

            if (templateId == default)
            {
                tracingService.Trace($"Skipping because no email template was specified");
                return null;
            }

            if (String.IsNullOrWhiteSpace(sender))
            {
                tracingService.Trace($"Skipping because no sender was specified");
                return null;
            }

            if (String.IsNullOrWhiteSpace(toRecipient) && String.IsNullOrWhiteSpace(ccRecipient) && String.IsNullOrWhiteSpace(bccRecipient))
            {
                tracingService.Trace($"Skipping because no email recipients were specified");
                return null;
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

            var title = emailTemplateEnt.Attributes.Contains("title") ? emailTemplateEnt.Attributes["title"] as string : null;
            var templatetypecode = emailTemplateEnt.Attributes.Contains("templatetypecode") ? emailTemplateEnt.Attributes["templatetypecode"] as string: null; // e.g. "incident" for Case.
            tracingService.Trace($"Found email template for {templateId}: templatetypecode = {templatetypecode}, title = {title}");

            ////////////////////////////////
            /// Get the regarding object

            // Convert the regarding object odata string into an Entity Reference.
            // The regardingObjectEntRef.LogicalName is likely to be same as templatetypecode.
            EntityReference regardingObjectEntRef = ParseRegardingObject(regarding);
            if (!String.IsNullOrWhiteSpace(regarding) && 
                (regardingObjectEntRef == null || regardingObjectEntRef.LogicalName == null || regardingObjectEntRef.Id == null || regardingObjectEntRef.Id == default))
            {
                throw new ArgumentException($"Invalid format for Regarding {regarding}");
            }
            
            ////////////////////////////////
            /// Get email record to create

            Entity emailEnt = GetEmailInstantiatedFromTemplate(emailTemplateEnt, regardingObjectEntRef); // Note: the email record hasn't been created in the db yet.
            //Entity emailEnt = GetEmailFromTemplate(emailTemplateEnt); // TODO: check if this required. Does GetEmailInstantiatedFromTemplate handle null object types and object ids?

            if (regardingObjectEntRef != null) emailEnt["regardingobjectid"] = regardingObjectEntRef; // Set the email's Regarding Object.

            ////////////////////////////////
            /// Set the from, to, cc & bcc email fields.

            // Convert the email lists (odata csv format) into Entity References and remove duplicates.
            var senderActivityParties = ConvertOdataToActivityParties(sender);
            var toRecipientActivityParties = ConvertOdataToActivityParties(toRecipient);
            var ccRecipientActivityParties = ConvertOdataToActivityParties(ccRecipient);
            var bccRecipientActivityParties = ConvertOdataToActivityParties(bccRecipient);
            //if (!String.IsNullOrWhiteSpace(target)) {  ... } // TODO: Implement this nice-to-have. Note: if a target is set then it trumps the activity parties above.

            // Process the email recipients, e.g. remove persons flagged as Do Not Email and use Shared Mailboxes if a person has one.
            ProcessEmailRecipients(toRecipientActivityParties);
            ProcessEmailRecipients(ccRecipientActivityParties);
            ProcessEmailRecipients(bccRecipientActivityParties);

            // Set the corresponding email fields.
            SetEmailField(emailEnt, "from", senderActivityParties);
            SetEmailField(emailEnt, "to", toRecipientActivityParties);
            SetEmailField(emailEnt, "cc", ccRecipientActivityParties);
            SetEmailField(emailEnt, "bcc", bccRecipientActivityParties);

            ////////////////////////////////
            /// Mail merge

            if (!String.IsNullOrWhiteSpace(mailMerge))
            {
                var replacementTokens = JsonSerializer.Deserialize<Dictionary<string, string>>(mailMerge);
                MailMerge(emailEnt, replacementTokens);
            }

            ////////////////////////////////
            /// Create email db record
           
            tracingService.Trace($"Creating email record");        
            Guid emailId = adminService.Create(emailEnt);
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

            adminService.Execute(sendEmailreq);

            tracingService.Trace($"Email sent");
        }

        void SetEmailField(Entity emailEnt, string fieldName, List<Entity> activityPartyEnts)
        {
            if (activityPartyEnts == null|| activityPartyEnts.Count == 0)
            {
                tracingService.Trace($"Setting '{fieldName}' field to null");
                emailEnt[fieldName] = null;
            }
            else
            {
                var entRefs = String.Join(", ", activityPartyEnts.Select(p => $"{p.LogicalName} {p.Id}"));
                tracingService.Trace($"Setting '{fieldName}' field to {entRefs}");

                emailEnt[fieldName] = activityPartyEnts.ToArray();
            }
        }

        /// <summary>
        /// Process the email recipients, e.g. remove persons flagged as Do Not Email and use Shared Mailboxes if a person has one.
        /// </summary>
        void ProcessEmailRecipients(List<Entity> activityPartyEnts)
        {
            if (activityPartyEnts == null || activityPartyEnts.Count == 0) return; // Nothing to do.

            foreach (var activityPartyEnt in activityPartyEnts.ToList()) // Uses a copy of the list. Allows for removes.
            {
                var logicalName = activityPartyEnt.LogicalName;
                var id = activityPartyEnt.Id;
                tracingService.Trace($"Processing email recipient {logicalName} {id}");

                if (logicalName == null || id == null) continue; // Unlikely

                if (logicalName == "contact") // Is a person.
                {
                    var personEnt = GetPerson(id); // Read the person (contact) record.
                    var fullName = personEnt.Contains("fullname") ? personEnt.GetAttributeValue<string>("fullname") : null;
                    var doNotEmail = personEnt.Contains("donotemail") ? personEnt.GetAttributeValue<bool>("donotemail") : false;
                    tracingService.Trace($"Is a person email recipient: full name = {fullName}");

                    if (doNotEmail) // Person flagged as not to recieve emails.
                    {
                        tracingService.Trace($"Person is flagged as Do Not Email so excluding them from the email recipients");
                        activityPartyEnts.Remove(activityPartyEnt); // Remove the person from the email recipients.
                        continue; // Skip.
                    } 
                    
                    if (useSharedMailbox) // Check for shared mailboxes. Currently this plugin only supports shared mailboxes linked to person records.
                    {
                        var sharedMailBoxEnts = GetSharedMailBoxesForPerson(id);
                        tracingService.Trace($"Found {sharedMailBoxEnts?.Entities?.Count} shared mailboxes for the person");

                        if (sharedMailBoxEnts != null && sharedMailBoxEnts.Entities.Count > 0) // Person has shared mailboxes.
                        {
                            // Use the person's share mailboxes instead of their normal email address, i.e.
                            // remove the person from the email recipients then add the person's shared mailed boxes.

                            tracingService.Trace($"Person has shared mailboxes so removing their normal email address from the email recipients");
                            activityPartyEnts.Remove(activityPartyEnt); // Remove the person from the email recipients.

                            foreach (var sharedMailBoxEnt in sharedMailBoxEnts.Entities)
                            {
                                var sharedMailBoxId = sharedMailBoxEnt.Id;
                                var sharedMailBoxName = sharedMailBoxEnt.Contains("hs_name") ? sharedMailBoxEnt.GetAttributeValue<string>("hs_name") : null;
                                var sharedMailBoxQueue = sharedMailBoxEnt.Contains("hs_queue") ? sharedMailBoxEnt.GetAttributeValue<EntityReference>("hs_queue") : null;

                                tracingService.Trace($"Adding queue of Shared Mailbox {sharedMailBoxName} ({sharedMailBoxId}) to email recipients: queue = {sharedMailBoxQueue?.Id} ({sharedMailBoxQueue?.Name}");
                                if (sharedMailBoxQueue != null)
                                {
                                    Entity newActivityPartyEnt = new Entity("activityparty");
                                    newActivityPartyEnt["partyid"] = sharedMailBoxQueue;
                                    activityPartyEnts.Add(newActivityPartyEnt);
                                }
                            }
                        }
                    }
                }
//              else if (logicalName == "systemuser") // Is a user.
//              {
//                  // There are currently no special requirements for users.
//              }
            }
        }

        /// <summary>
        /// Converts the regarding object odata string into an Entity Reference, e.g.
        /// "/incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)" -> "incident" and "2c5561d2-8cb5-4102-b687-7ecacb6125d7".
        ///
        /// The entity collection name in the odata is converted to its logical name, e.g. "incidents" -> "incident".
        /// </summary>
        private EntityReference ParseRegardingObject(string regardingObject)
        {
            if (String.IsNullOrWhiteSpace(regardingObject)) return null; // Nothing to do.

            var entityReferences = ConvertOdataToEntityReferences(regardingObject, removeDuplicates: true);
            tracingService.Trace($"Found {entityReferences?.Count} entity references in Regarding Object {regardingObject}");

            EntityReference entRef = null;
            if (entityReferences != null && entityReferences.Count > 0)
            {
                entRef = entityReferences[0];
                tracingService.Trace($"Regarding Object: {entRef.Id} ({entRef?.LogicalName}");
            }
            return entRef;
        }

        /// <summary>
        /// Converts a comma separated odata list to list of ActivityParty and remove duplicates.
        /// <paramref name="odata">For example, "systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)"</paramref>
        /// </summary>
        private List<Entity> ConvertOdataToActivityParties(string odata)
        {
            var entityReferences = ConvertOdataToEntityReferences(odata, removeDuplicates: true);
            tracingService.Trace($"Found {entityReferences?.Count} entity references in odata {odata}");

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
        /// Remove duplicates, if specified.
        /// <paramref name="odata">For example, "systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)"</paramref>
        /// <paramref name="removeDuplicates">Indicates if duplicates shoudl be removed. Default is false.</paramref>
        /// </summary>
        private List<EntityReference> ConvertOdataToEntityReferences(string odata, bool removeDuplicates = false)
        {
            if (String.IsNullOrWhiteSpace(odata)) return null; // Nothing to do.

            var odataObjs = ParseOdataObjects(odata);
            tracingService.Trace($"Found {odataObjs.Count} odata objects in {odata}");

            if (odataObjs == null || odataObjs.Count == 0) return null; // Nothing to do.

            List<EntityReference> entityReferences = new List<EntityReference>();
            foreach (var odataObj in odataObjs)
            {
                var objectType = odataObj.Key;
                var objectId = odataObj.Value;
                entityReferences.Add(new EntityReference(objectType, objectId));
            }
            if (removeDuplicates) entityReferences = entityReferences.Distinct().ToList(); // Remove duplicates.
            return entityReferences;
        }

        /// <summary>
        /// Converts a comma separated odata list to a map. It maps the entity logical name to the entity id.
        /// <paramref name="odataObj">For example, "systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)"</paramref>
        /// </summary>
        private Dictionary<string, Guid> ParseOdataObjects(string odataObj)
        {
            char[] odataDelimiters = { '(' };
            char[] csvDelimiters = { ',' };
            Dictionary<string, Guid> map = new Dictionary<string, Guid>();

            if (String.IsNullOrWhiteSpace(odataObj)) return map; // Nothing to do.

            tracingService.Trace($"Parsing odataObj {odataObj}");

            if (odataObj.Length < 40) // Cannot be parsed. Guid length is 36 chars only.
            {
                return map;
            }

            odataObj = odataObj.Replace("/", ""); // e.g. "/incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)" ->  "incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)" 

            var splits = odataObj.Split(csvDelimiters, StringSplitOptions.RemoveEmptyEntries);
            foreach (var odataStr in splits)
            {
                // "incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)" -> ["incidents", "2c5561d2-8cb5-4102-b687-7ecacb6125d7"]            
                var odataSplit = odataStr.Split(odataDelimiters, StringSplitOptions.RemoveEmptyEntries);

                if (odataSplit.Length >= 2) // Should be 2.
                {
                    var objectType = odataSplit[0];
                    if (!string.IsNullOrWhiteSpace(objectType))  // has an object type.
                    {
                        objectType = objectType.Trim();
                        objectType = GetEntityLogicalNameFromCollectionName(objectType); // e.g. "incidents" -> "incident"

                        if (Guid.TryParse(odataSplit[1], out Guid objectIdParsed)) // has an object id.
                        {
                            map.Add(objectType, objectIdParsed);
                        }
                    }
                }
            }

            return map;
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

        /// <summary>
        /// Instantiates an email record from the email template. 
        /// The record is not created in database. 
        /// </summary>
        private Entity GetEmailInstantiatedFromTemplate(Entity template, EntityReference objectEntRef)
        {
            tracingService.Trace($"Instantiating email template {template} for object {objectEntRef?.Id} ({objectEntRef?.LogicalName})");

            var instantiateTemplateRequest = new InstantiateTemplateRequest();
            instantiateTemplateRequest.TemplateId = template.Id;
            if (objectEntRef != null) instantiateTemplateRequest.ObjectId = objectEntRef.Id;  // e.g. a guid for a user id
            if (objectEntRef != null) instantiateTemplateRequest.ObjectType = objectEntRef.LogicalName; // e.g. "systemuser"
            var instantiateTemplateResponse = adminService.Execute(instantiateTemplateRequest) as InstantiateTemplateResponse;

            Entity email = null;
            if (instantiateTemplateResponse?.EntityCollection?.Entities == null || instantiateTemplateResponse.EntityCollection.Entities.Count == 0)
            {
                tracingService.Trace($"Cannot instantiate email template");
            }
            else
            {
                email = instantiateTemplateResponse.EntityCollection.Entities[0];
                tracingService.Trace($"Instantiated email template: email id = {email.Id}");
            }

            return email;
        }


        /// <summary>
        /// Mail merge into the email's subject and body. 
        /// Uses token replacement, i.e. does a search & replace using the specified tokens and values.
        /// </summary>
        /// <param name="emailEnt">The email to update</param>
        /// <param name="replacementTokens">The token substitutions in a json format, e.g
        ///     {{'#TotalCost#', '182.15'}, {'#CompanyName#', 'ACME'}}</param>
        private void MailMerge(Entity emailEnt, Dictionary<string, string> replacementTokens)
        {
            if (replacementTokens == null || replacementTokens.Count == 0) return; // Nothing to do.

            var subject = emailEnt["subject"] as string;
            var description = emailEnt["description"] as string;
            
            // Update tokens in email subject.
            tracingService.Trace("Updating tokens in email subject");
            //subject = GetDataFromXml(subject, "match");
            subject = ReplaceTokens(replacementTokens, subject);

            // Update tokens in email body.
            tracingService.Trace("Updating tokens in email description (body)");
            description = GetDataFromXml(description, "match");
            description = ReplaceTokens(replacementTokens, description);

            emailEnt["subject"] = subject; // StripHTML(subject);
            emailEnt["description"] = description;
        }

        private Entity GetPerson(Guid contactId)
        {
            QueryExpression query = new QueryExpression
            {
                EntityName = "contact",
                ColumnSet = new ColumnSet("contactid", "fullname", "donotemail"), // "emailaddress1"
                Criteria = new FilterExpression()
            };
            query.Criteria.AddCondition("contactid", ConditionOperator.Equal, contactId);
            EntityCollection templateEntityCollection = adminService.RetrieveMultiple(query);
            return templateEntityCollection.Entities.FirstOrDefault();
        }

        private EntityCollection GetSharedMailBoxesForPerson(Guid contactId)
        {
            QueryExpression query = new QueryExpression
            {
                EntityName = "hs_sharedmailboxlink",
                ColumnSet = new ColumnSet("hs_sharedmailboxlinkid", "hs_name", "hs_queue"),
                Criteria = new FilterExpression()
            };
            query.Criteria.AddCondition("hs_person", ConditionOperator.Equal, contactId); // Matches the person
            query.Criteria.AddCondition("statecode", ConditionOperator.Equal, 0); // Is active
            query.Orders.Add(new OrderExpression("hs_name", OrderType.Ascending)); // Sort by Shared MailBox name.
            return adminService.RetrieveMultiple(query);
        }

        private string GetEntityLogicalNameFromCollectionName(string logicalCollectionName)
        {
            QueryExpression query = new QueryExpression("entity");
            query.NoLock = true;
            query.ColumnSet = new ColumnSet(new string[] { "logicalname" });
            query.Criteria.AddCondition(new ConditionExpression("logicalcollectionname", ConditionOperator.Equal, logicalCollectionName));

            EntityCollection entityEnts = adminService.RetrieveMultiple(query);

            string logicalName = null;
            if (entityEnts.Entities.Count > 0)
            {
                var entityEnt = entityEnts.Entities[0];
                logicalName = entityEnt.Contains("logicalname") ? entityEnt.Attributes["logicalname"] as string : null; 
            }
            return logicalName;
        }

        private Entity GetTemplate(Guid templateid)
        {
            QueryExpression query = new QueryExpression("template");
            query.NoLock = true;
            query.ColumnSet = new ColumnSet(new string[] { "templateid", "templatetypecode", "title", "subject", "body" });
            query.Criteria.AddCondition(new ConditionExpression("templateid", ConditionOperator.Equal, templateid));

            EntityCollection templatesCollection = adminService.RetrieveMultiple(query);
            return templatesCollection.Entities.FirstOrDefault();
        }

        /*
        private static string StripHTML(string input)
        {
            return Regex.Replace(input, "<.*?>", String.Empty);
        }
        */

        private static string GetDataFromXml(string content, string attributeName)
        {
            var data = string.Empty;
            if (!string.IsNullOrEmpty(content) && !string.IsNullOrEmpty(attributeName))
            {
                XDocument document = XDocument.Parse(content);

                // Get the Element with the attribute name specified.
                XElement element = document.Descendants().Where(ele => ele.Attributes().Any(attr => attr.Name == attributeName)).FirstOrDefault();
                if (element == null) data = element.Value;
            }
            return data;
        }

        private static string ReplaceTokens(Dictionary<string, string> tokens, string content)
        {
            if (!String.IsNullOrWhiteSpace(content) && tokens != null)
            { 
                foreach (var token in tokens.Keys)
                {
                    if (!String.IsNullOrWhiteSpace(token))
                    {
                        content = content.Replace(token, tokens[token]);
                    }
                }   
            }
            return content;
        }
    }
}
