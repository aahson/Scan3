using System.Diagnostics;
using FakeXrmEasy;
using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using Xunit;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using CSYW.Unify.SCAN.Plugins.Tables.email;
using Microsoft.Crm.Sdk.Messages;

namespace CSYW.Unify.SCAN.Plugins.Tests.Tables.email
{
    /// <summary>
    /// Unit test for the SendTemplatedEmailBusinessLogic class.
    /// 
    /// D365 unit testing tips:
    ///     Mocking unimplemented organisation requests in FakeXrmEasy
    ///     http://www.bwmodular.org/blog/mocking-unimplemented-organisation-requests-in-fakexrmeasy
    ///     
    ///     How to set EntityCollection property of service response for unit testing purposes [CRM] 
    ///     https://bernado-nguyen-hoan.com/2017/02/16/how-to-set-entitycollection-property-of-service-response-for-unit-testing-purposes-crm/
    ///     
    ///     My experience writing unit tests with FakeXRMEasy
    ///     https://www.cosmansdynamics.com/2018/03/29/my-experience-writing-unit-tests-with-fakexrmeasy/
    /// 
    /// </summary>
    public class SendTemplatedEmailBusinessLogicTest
    {
        private readonly IOrganizationService adminService;
        private readonly ITracingService tracingService;
        private readonly XrmFakedContext context;

        private readonly SendTemplatedEmailBusinessLogic sendEmailBL;

        private readonly Guid TEMPLATE1_ID = new Guid("77170a20-f7e6-ec11-bb3d-0022481800c1"); // Email template "Notify Approver and Referrer of SCAN Rejection"
        private const string SENDER1 = "queues(d4522441-ddd0-ec11-a7b6-0022481800c1)";
        private const string REGARDING1 = "/incidents(289b7f79-ff87-4095-aec9-82ff54d25773)";
        private const string TO_RECIPIENT1 = "systemusers(c8c623b9-59c7-ec11-a7b5-002248180fcf)";
        private const string SUBJECT1_INNER_XML = @" 
                    <div data-wrapper=""true"" style=""font-size:9pt;font-family:'Segoe UI','Helvetica Neue',sans-serif;"">
                        REFERRAL REJECTED - A SCAN referral has been rejected by #REJECTION_USER#
                    </div>
                    ";
        private const string BOBY1_INNER_XML = @" 
                    <div>
                        A referral you approved has been rejected by a Coordinator:
                        <br/>
                        SCAN Team: #SCAN_TEAM_NAME#
                        <br/>
                        Case Title #CASE_TITLE#
                    </div>
                    ";
        private const string MAIL_MERGE1 = @"{ ""tokens"": [
                    { ""token"": ""#REJECTION_USER#"", ""valStr"": ""RejectionUser1"" },                                        
                    { ""token"": ""#SCAN_TEAM_NAME#"", ""valStr"": ""ScanTeam1"" }, 
                    { ""token"": ""#CASE_TITLE#"",     ""valStr"": ""ACME"" }
            ] }";
    
        private const bool USE_SHARED_MAILBOX1 = true;

        private readonly Guid contact1Id = Guid.NewGuid();
        private readonly Guid contact2Id = Guid.NewGuid();
        private readonly Guid contact3Id = Guid.NewGuid();
        private readonly Guid contact4Id = Guid.NewGuid();
        private readonly Guid contact5Id = Guid.NewGuid();

        private Template template = null;
        private Entity_Ent entityIncident = null;
        private Entity_Ent entityQueue = null;
        private Entity_Ent entitySystemUser = null;
        private Email instantiatedEmail = null;

        private List<Entity> entitiesToPreLoad = null;

        public SendTemplatedEmailBusinessLogicTest()
        {
            entitiesToPreLoad = new List<Entity>();

            context = new XrmFakedContext();
            adminService = context.GetOrganizationService();
            tracingService = context.GetFakeTracingService();

            /////////////////////////////
            // Data setup

            template = new Template
            {
                Id = TEMPLATE1_ID,
                TemplateTypeCode = "incident",
                Title = "Notify Approver and Referrer of SCAN Rejection",
                Subject = GenerateTemplateBodyXml(SUBJECT1_INNER_XML),
                Body = GenerateTemplateBodyXml(BOBY1_INNER_XML)
            };
            entitiesToPreLoad.Add(template);

            instantiatedEmail = new Email()
            {
                //ActivityId = Guid.NewGuid(),            // not set at this point.
                Subject = SUBJECT1_INNER_XML,
                Description = BOBY1_INNER_XML
            };

            entityIncident = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "incident",               // Not to be confused with the OOTB LogicalName field which is "entity".
                CollectionName = "incidents"             // Not to be confused with the OOTB LogicalCollectionName field.
            };
            entitiesToPreLoad.Add(entityIncident);

            entityQueue = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "queue",                 // Not to be confused with the OOTB LogicalName field which is "entity".
                CollectionName = "queues"               // Not to be confused with the OOTB LogicalCollectionName field.
            };
            entitiesToPreLoad.Add(entityQueue);

            entitySystemUser = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "systemuser",            // Not to be confused with the OOTB LogicalName field which is "entity".
                CollectionName = "systemusers"          // Not to be confused with the OOTB LogicalCollectionName field.
            };
            entitiesToPreLoad.Add(entitySystemUser);

            var contact = new Contact(new // trick to set the read-only field FullName.
            {
                Id = contact1Id,
                FullName = "TestFirstName TestSurname",
                DoNotEMail = false
            });
            entitiesToPreLoad.Add(contact);


            ////////////////////////////////

            context.AddExecutionMock<InstantiateTemplateRequest>(InstantiateTemplateResponseMock);

            sendEmailBL = new SendTemplatedEmailBusinessLogic(adminService, tracingService); // Business class being tested.
        }

        private OrganizationResponse InstantiateTemplateResponseMock(OrganizationRequest req)
        {
            var response = new InstantiateTemplateResponse();
            response.Results["EntityCollection"] = new EntityCollection( // -> InstantiateTemplateResponse.EntityCollection
                    new List<Entity> { instantiatedEmail });
            return response;
        }

        [Fact]
        public void SimpleEmail_Positive()
        {
            // Arrange
            Guid templateId = template.Id;
            string sender = "queues(d4522441-ddd0-ec11-a7b6-0022481800c1)";
            string regarding = "/incidents(289b7f79-ff87-4095-aec9-82ff54d25773)";
            string toRecipient = $"systemusers({contact1Id})";
            string ccRecipient = $"systemusers({contact1Id}), systemusers({contact1Id})"; // Test is removes this duplicate.
            string bccRecipient = $"systemusers({contact3Id}), systemusers({contact4Id},systemusers({contact5Id})"; 
            string mailMerge = MAIL_MERGE1;
            bool useSharedMailbox = false;

            context.Initialize(entitiesToPreLoad); // Load the prep db records.
            Debug.WriteLine("Pre load: records: " + ConvertPreLoadedEntitiesToTraceMessage());
    
            // Act
            var emailId = sendEmailBL.SendEmail(
                templateId: templateId,
                regarding: regarding,
                sender: sender,
                toRecipient: toRecipient,
                ccRecipient: ccRecipient,
                bccRecipient: bccRecipient,
                mailMerge: mailMerge,
                useSharedMailbox: useSharedMailbox);

            // Assert
            Assert.NotNull(emailId);
            var email = GetEmail(emailId);

            var emailResult = ConvertEmailToTraceMessage(email); // User friendly format.
            Debug.WriteLine("Post load: email: " + emailResult); 

 
            Assert.NotNull(email.RegardingObjectId);
            //Assert.NotNull(email.Sender); // e.g. unifytestdev08scanteam@communities.qld.gov.au
            Assert.NotNull(email.From); // e.g. queue:d4522441-ddd0-ec11-a7b6-0022481800c1
            //Assert.NotNull(email.ToRecipients); // e.g. Caroline.Ferris @cyjma.qld.gov.au;
            Assert.NotNull(email.To); // e.g systemuser:c8c623b9-59c7-ec11-a7b5-002248180fcf     
            Assert.NotNull(email.Cc);
            Assert.NotNull(email.Bcc);
            Assert.NotNull(email.Subject);
            Assert.NotNull(email.Description);
   
            Assert.Single(email.From);
            Assert.Single(email.To);
            Assert.Single(email.Cc); // Original was 2 but has duplicates so it should be 1.
            Assert.Equal(3, email.Bcc.Count());
            Debug.WriteLine("template.Body = " + template.Body);
            Debug.WriteLine("email.Description = " + email.Description);
            Assert.NotEqual(email.Description, template.Body);

            // Check mail merge, i.e. token replacements.
            Assert.Contains("RejectionUser1", email.Subject);
            Assert.Contains("ScanTeam1", email.Description);
            Assert.Contains("ACME", email.Description);

            Debug.WriteLine("Finished");
        }

        private Email GetEmail(Guid? emailId)
        {
            if (emailId == null) return null;

            var email = (from q in context.CreateQuery(Email.EntityLogicalName).Cast<Email>()
                         where q.Id == emailId
                         select new Email
                         {
                             RegardingObjectId = q.RegardingObjectId,
                             Sender = q.Sender,
                             From = q.From,
                             ToRecipients = q.ToRecipients,
                             To = q.To,                     
                             Cc = q.Cc,
                             Bcc = q.Bcc,
                             Subject = q.Subject,
                             Description = q.Description
                         }).ToList().FirstOrDefault();
            return email;
        }

        private static string ConvertEmailToTraceMessage(Email email)
        {
            string msg = "";
            if (email == null) return msg;

            msg += "From = " + ConvertActivityPartiesToTraceMessage(email.From);
            msg += ", To = " + ConvertActivityPartiesToTraceMessage(email.To);
            msg += ", CC = " + ConvertActivityPartiesToTraceMessage(email.Cc);
            msg += ", BCC = " + ConvertActivityPartiesToTraceMessage(email.Bcc);
            return msg;
        }

        // 
        private static string ConvertActivityPartiesToTraceMessage(System.Collections.Generic.IEnumerable<Microsoft.Xrm.Sdk.Entity> activityParties)
        {
            string msg = "";
            if (activityParties != null && activityParties.Count() > 0)
            {
                foreach (var activityPartyRef in activityParties)
                {
                    EntityReference partyRef = activityPartyRef?.GetAttributeValue<EntityReference>("partyid");
                    if (partyRef == null || partyRef == null) msg += " ()";
                    else msg += partyRef.LogicalName + "(" + partyRef.Id + ")";
                }
            }
            return msg;
        }

        private string ConvertPreLoadedEntitiesToTraceMessage()
        {
            var preLoadedEntities = (
                from q in context.CreateQuery(Entity_Ent.EntityLogicalName).Cast<Entity_Ent>()
                select q.CollectionName).ToList();

            return String.Join(", entity: CollectionName ", preLoadedEntities.Select(p => p)); // User friendly format.
        }

        /// <summary>
        ///  Helps generate the xml found in template.subject. It's effective a wrapper around the user entered xml. 
        /// </summary>
        /// <param name="innerXml">The xml content to add to the user entered part</param>
        /// <returns>Xml suitable for template.subject.</returns>
        private static string GenerateTemplateSubjectXml(string innerXml)
        {
            return GenerateTemplateBodyXml(innerXml); // Both use the same wrapper.
        }
 
        /// <summary>
        ///  Helps generate the xml found in template.body. It's effective a wrapper around the user entered xml. 
        /// </summary>
        /// <param name="innerXml">The xml content to do into the user enter part</param>
        /// <returns>Xml suitable for template.body.</returns>
        private static string GenerateTemplateBodyXml(string innerXml)
        {
            string bodyXml = $@"
                    <?xml version=""1.0"" ?>
                    <xsl:stylesheet xmlns:xsl=""http://www.w3.org/1999/XSL/Transform"" version=""1.0"">
                    <xsl:output method=""text"" indent=""no""/>
                    <xsl:template match=""/data"">
                    <![CDATA[
                    {innerXml}
                    ]]>
                    </xsl:template></xsl:stylesheet>
                    ";
            return bodyXml;
        }
    }
}