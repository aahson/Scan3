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
using System.Reflection;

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
    ///     C# (CSharp) FakeXrmEasy XrmFakedContext.ExecutePluginWith Examples
    ///     https://csharp.hotexamples.com/examples/FakeXrmEasy/XrmFakedContext/ExecutePluginWith/php-xrmfakedcontext-executepluginwith-method-examples.html
    /// 
    /// </summary>
    public class SendTemplatedEmailBusinessLogicTest
    {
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

        private readonly IOrganizationService service;
        private readonly ITracingService tracingService;
        private readonly XrmFakedContext fakeContext;

        private readonly SendTemplatedEmailBusinessLogic sendEmailBL;
        private Template template = null;
        private Email instantiatedEmail = null;
        private List<Entity> entitiesToPreLoad = null;
        private readonly Guid contact1Id = Guid.NewGuid();
        private readonly Guid contact2Id = Guid.NewGuid();
        private readonly Guid contact3Id = Guid.NewGuid();
        private readonly Guid contact4Id = Guid.NewGuid();
        private readonly Guid contact5Id = Guid.NewGuid();

        public SendTemplatedEmailBusinessLogicTest()
        {
            entitiesToPreLoad = new List<Entity>();

            ////////////////////////////////////////
            /// Set up Fake Xrm Easy.

            fakeContext = new XrmFakedContext();
            var pluginContext = fakeContext.GetDefaultPluginContext();
            service = fakeContext.GetOrganizationService();
            tracingService = fakeContext.GetFakeTracingService();

            ////////////////////////////////////////
            // Initialise an Email object with test data.

            instantiatedEmail = new Email()
            {
                //ActivityId = Guid.NewGuid(),            // not set at this point.
                Subject = SUBJECT1_INNER_XML,
                Description = BOBY1_INNER_XML
            };

            ////////////////////////////////////////
            // Populate the "template" table.

            template = new Template
            {
                Id = TEMPLATE1_ID,
                TemplateTypeCode = "incident",
                Title = "Notify Approver and Referrer of SCAN Rejection",
                Subject = GenerateTemplateBodyXml(SUBJECT1_INNER_XML),
                Body = GenerateTemplateBodyXml(BOBY1_INNER_XML)
            };
            entitiesToPreLoad.Add(template);

            ////////////////////////////////////////
            // Populate the "entity" table.

            Entity_Ent entityIncident = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "incident",               // Not to be confused with the OOTB LogicalName field which is "entity".
                CollectionName = "incidents"             // Not to be confused with the OOTB LogicalCollectionName field.
            };
            entitiesToPreLoad.Add(entityIncident);

            Entity_Ent entityQueue = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "queue",
                CollectionName = "queues"
            };
            entitiesToPreLoad.Add(entityQueue);

            Entity_Ent entitySystemUser = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "systemuser",
                CollectionName = "systemusers"
            };
            entitiesToPreLoad.Add(entitySystemUser);

            Entity_Ent entityContact = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "contact",
                CollectionName = "contacts"
            };
            entitiesToPreLoad.Add(entityContact);

            ////////////////////////////////////
            // Populate the "contact" table.

            var contact1 = new Contact(new // the 'new' is a trick to set the read-only field FullName.
            {
                Id = contact1Id,
                FullName = "Test1_FirstName Test1_Surname",
                DoNotEMail = false,
                EMailAddress1 = "test1@acmetest.org"
            });
            entitiesToPreLoad.Add(contact1);

            var contact2 = new Contact(new
            {
                Id = contact2Id,
                FullName = "Test2_FirstName Test2_Surname",
                DoNotEMail = false,
                EMailAddress1 = "test2@acmetest.org"
            });
            entitiesToPreLoad.Add(contact2);

            var contact3 = new Contact(new
            {
                Id = contact3Id,
                FullName = "Test3_FirstName Test3_Surname",
                DoNotEMail = false,
                EMailAddress1 = "test3@acmetest.org"
            });
            entitiesToPreLoad.Add(contact3);

            var contact4 = new Contact(new
            {
                Id = contact4Id,
                FullName = "Test4_FirstName Test4_Surname",
                DoNotEMail = false,
                EMailAddress1 = "test4@acmetest.org"
            });
            entitiesToPreLoad.Add(contact4);

            var contact5 = new Contact(new
            {
                Id = contact5Id,
                FullName = "Test5_FirstName Test5_Surname",
                DoNotEMail = false,
                // EMailAddress1 is defaulted to null. This will cause this person to be skipped in the plugin.
            });
            entitiesToPreLoad.Add(contact5);

            ////////////////////////////////////
            // Mock certain D365 Execute calls.

            fakeContext.AddExecutionMock<InstantiateTemplateRequest>(InstantiateTemplateResponseMock);

            ////////////////////////////////////
            // Initialise the business class

            sendEmailBL = new SendTemplatedEmailBusinessLogic(pluginContext, service, tracingService); // Business class being tested.
        }


        /// <summary>
        /// Mock the Excecute(<TemplateRequest>) calls.
        /// </summary>
        /// <param name="req">Ignored</param>
        /// <returns>A TemplateResponse object as super type OrganizationResponse</returns>
        private OrganizationResponse InstantiateTemplateResponseMock(OrganizationRequest req)
        {
            // See "Mocking unimplemented organisation requests in FakeXrmEasy"
            //     http://www.bwmodular.org/blog/mocking-unimplemented-organisation-requests-in-fakexrmeasy
   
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
            string toRecipient = $"contacts({contact1Id})";
            string ccRecipient = $"contacts({contact1Id}), contacts({contact1Id})"; // Plugin will remove the duplicate.
            string bccRecipient = $"contacts({contact1Id}), contacts({contact2Id},contacts({contact3Id})"; 
            string mailMerge = MAIL_MERGE1;
            bool useSharedMailbox = false;
            
            fakeContext.Initialize(entitiesToPreLoad); // Load the prep db records.

            Debug.WriteLine($"Pre load: records: {ConvertPreLoadedEntitiesToTraceMessage()}");
            Debug.WriteLine($"sender = {sender}");
            Debug.WriteLine($"regarding = {regarding}");
            Debug.WriteLine($"toRecipient = {toRecipient}");
            Debug.WriteLine($"ccRecipient = {ccRecipient}");
            Debug.WriteLine($"bccRecipient = {bccRecipient}");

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
            Assert.NotNull(email.To); // e.g contact:c8c623b9-59c7-ec11-a7b5-002248180fcf     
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

        [Fact]
        public void PersonWithMissingEmailAddress_Positive()
        {
            // Arrange
            Guid templateId = template.Id;
            string sender = "queues(d4522441-ddd0-ec11-a7b6-0022481800c1)";
            string regarding = "/incidents(289b7f79-ff87-4095-aec9-82ff54d25773)";
            string toRecipient = $"contacts({contact5Id})"; // This person has no email address.
            string ccRecipient = null;
            string bccRecipient = null;
            string mailMerge = null;
            bool useSharedMailbox = false;

            fakeContext.Initialize(entitiesToPreLoad); // Load the prep db records.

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
            Assert.Null(emailId); // No email sent because person has no email address.
        }

        private Email GetEmail(Guid? emailId)
        {
            if (emailId == null) return null;

            var email = (from q in fakeContext.CreateQuery<Email>()
                         where q.Id == emailId
                         select q).ToList().FirstOrDefault();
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

        /// <summary>
        /// Convert the Activities into a string that is easy to use in a debug print.
        /// </summary>
        private static string ConvertActivityPartiesToTraceMessage(IEnumerable<Microsoft.Xrm.Sdk.Entity> activityParties)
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

        /// <summary>
        /// Convert the records in the "entity" table into a string that is easy to use in a debug print.
        /// </summary>
        private string ConvertPreLoadedEntitiesToTraceMessage()
        {
            var preLoadedEntities = (
                from q in fakeContext.CreateQuery<Entity_Ent>()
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