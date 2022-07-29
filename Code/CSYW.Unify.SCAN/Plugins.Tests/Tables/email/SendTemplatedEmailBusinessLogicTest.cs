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
using System.Web;

///  -> CSYW.Unify.SCAN.Plugins.Tables.email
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
        private const string SCAN_APP_BASE_URL = "https://unify-dev08.crm6.dynamics.com/main.aspx?appid=a38b0c49-c2cc-ec11-a7b6-002248180fcf";
        private const string PORTAL_BASE_URL = "https://unifydev8partnerportal.powerappsportals.com/";

        private readonly Guid TEMPLATE1_ID = new Guid("77170a20-f7e6-ec11-bb3d-0022481800c1"); // Email template "Notify Approver and Referrer of SCAN Rejection"
        private const string SENDER1 = "queues(d4522441-ddd0-ec11-a7b6-0022481800c1)";
 //     private Guid incidentId1 = new Guid("289b7f79-ff87-4095-aec9-82ff54d25773");
        private const string REGARDING1 ="/incidents(289b7f79-ff87-4095-aec9-82ff54d25773)";
        private const string SUBJECT1_INNER_XML = @" 
                    <div data-wrapper=""true"" style=""font-size:9pt;font-family:'Segoe UI','Helvetica Neue',sans-serif;"">
                        REFERRAL REJECTED - A SCAN referral has been rejected by #REJECTION_USER#
                    </div>
                    ";
        private const string BOBY1_INNER_XML = @" 
                <html>
                    <div>
                        A referral you approved has been rejected by a Coordinator:
                        <br/>
                        SCAN Team: #SCAN_TEAM_NAME#
                        <br/>
                        Case Title: #CASE_TITLE#
                        <br/>
                    </div>
                    <div>
                        CaseReadRecordUrl: #CaseReadRecordUrl#
                        <br/>
                        CasePortalReadRecordUrl: #CasePortalReadRecordUrl#
                        <br/>
                        CasePortalEditRecordUrl: #CasePortalEditRecordUrl#
                        <br/>
                        AgendaItemReadRecordUrl: #AgendaItemReadRecordUrl#
                        <br/>
                        AgendaItemPortalReadRecordUrl: #AgendaItemPortalReadRecordUrl#
                    </div>
                </html>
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

        private string toRecipient1 = null;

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

            var entityIncident = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "incident",               // Not to be confused with the OOTB LogicalName field which is "entity".
                CollectionName = "incidents"             // Not to be confused with the OOTB LogicalCollectionName field.
            };
            entitiesToPreLoad.Add(entityIncident);

            var entityQueue = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "queue",
                CollectionName = "queues"
            };
            entitiesToPreLoad.Add(entityQueue);

            var entitySystemUser = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "systemuser",
                CollectionName = "systemusers"
            };
            entitiesToPreLoad.Add(entitySystemUser);

            var entityContact = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "contact",
                CollectionName = "contacts"
            };
            entitiesToPreLoad.Add(entityContact);

            var entityHsParameter = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "hs_parameter",
                CollectionName = "hs_parameters"
            };
            entitiesToPreLoad.Add(entityHsParameter);

            var entityHsAgendaItem = new Entity_Ent()
            {
                Id = Guid.NewGuid(),
                LogicalName1 = "hs_agendaitem",
                CollectionName = "hs_agendaitems"
            };
            entitiesToPreLoad.Add(entityHsAgendaItem);

            ////////////////////////////////////
            // Populate the "hs_parameter" table.

            var paramSCANAppBaseUrl = new hs_parameter() 
            {
                Id = Guid.NewGuid(),
                hs_name = "SCAN_APP_BASE_URL",
                hs_Value = SCAN_APP_BASE_URL,
                hs_type = hs_ParameterType.BaseURL 
            };
            entitiesToPreLoad.Add(paramSCANAppBaseUrl);

            var paramPortalBaseUrl = new hs_parameter()
            {
                Id = Guid.NewGuid(),
                hs_name = "Portal_URL",
                hs_Key = "Portal_URL",
                hs_Value = PORTAL_BASE_URL,
                hs_type = hs_ParameterType.BaseURL
            };
            entitiesToPreLoad.Add(paramPortalBaseUrl);

            var param_SCAN_APP_BASE_URL = new hs_parameter()
            {
                Id = Guid.NewGuid(),
                hs_name = "SCAN_APP_BASE_URL",
                hs_Value = "https://unify-dev08.crm6.dynamics.com/main.aspx?appid=a38b0c49-c2cc-ec11-a7b6-002248180fcf",
                hs_type = hs_ParameterType.BaseURL
            };
            entitiesToPreLoad.Add(param_SCAN_APP_BASE_URL);

            var param_SCAN_PORTAL_URL_FORM_EDIT_incident = new hs_parameter()
            {
                Id = Guid.NewGuid(),
                hs_name = "SCAN_PORTAL_URL_FORM_EDIT_incident",
                hs_Value = "SCAN_Team_Draft_Referral_List/SCAN_Team_Draft_Referral_Form_Edit",
                hs_type = hs_ParameterType.BaseURL
            };
            entitiesToPreLoad.Add(param_SCAN_PORTAL_URL_FORM_EDIT_incident);

            var param_SCAN_PORTAL_URL_FORM_READ_hs_agendaitem = new hs_parameter()
            {
                Id = Guid.NewGuid(),
                hs_name = "SCAN_PORTAL_URL_FORM_READ_hs_agendaitem",
                hs_Value = "SCAN_Team_Meeting_List/SCAN_Team_Meeting_Read/SCAN_Team_Agenda_Item_Read",
                hs_type = hs_ParameterType.BaseURL
            };
            entitiesToPreLoad.Add(param_SCAN_PORTAL_URL_FORM_READ_hs_agendaitem);

            var param_SCAN_PORTAL_URL_FORM_READ_incident = new hs_parameter()
            {
                Id = Guid.NewGuid(),
                hs_name = "SCAN_PORTAL_URL_FORM_READ_incident",
                hs_Value = "SCANTeamCases/SCANTeamCaseForm",
                hs_type = hs_ParameterType.BaseURL
            };
            entitiesToPreLoad.Add(param_SCAN_PORTAL_URL_FORM_READ_incident);

            ////////////////////////////////////
            // Populate the "contact" table.

            toRecipient1 = $"contacts({contact1Id})";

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
            string sender = SENDER1;
            string regarding = REGARDING1;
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
        public void RecordUrlToken_Postive()
        {
            // Arrange
            Guid templateId = template.Id;
            string sender = SENDER1;
            string regarding = REGARDING1;
            string toRecipient = toRecipient1;
            string ccRecipient = null;
            string bccRecipient = null;
            bool useSharedMailbox = false;

            string case_hrefText = @"CASE: Colorado - SCAN Review - & "" < > 10/08/2022"; // Includes some special HTML characters. 
            string case_hrefTextJsonEncoded = System.Web.HttpUtility.JavaScriptStringEncode(case_hrefText);
            string case_hrefTextHtmlEncoded = HttpUtility.HtmlEncode(case_hrefText);

            string agendaItem_hrefText = @"AGENDA ITEM: TestAgendaItem1 - SCAN Review - & "" < > 10/08/2022"; // Includes some special HTML characters. 
            string agendaItem_hrefTextJsonEncoded = System.Web.HttpUtility.JavaScriptStringEncode(agendaItem_hrefText); // e.g. "AGENDA ITEM: TestAgendaItem1 - SCAN Review - \\u0026 \\\" \\u003c \\u003e 10/08/2022"
            string agendaItem_hrefTextHtmlEncoded = HttpUtility.HtmlEncode(agendaItem_hrefText); // "AGENDA ITEM: TestAgendaItem1 - SCAN Review - &amp; &quot; &lt; &gt; 10/08/2022"

            var case_hrefTextJsonEncoded_RecordUrlCRM = "RecordUrlCRM: " + case_hrefTextJsonEncoded;
            var case_hrefTextJsonEncoded_RecordUrlPortal = "RecordUrlPortal: " + case_hrefTextJsonEncoded;
            var case_hrefTextJsonEncoded_EditRecordUrlPortal = "EditRecordUrlPortal: " + case_hrefTextJsonEncoded;
            var case_hrefTextHtmlEncoded_RecordUrlCRM = "RecordUrlCRM: " + case_hrefTextHtmlEncoded;
            var case_hrefTextHtmlEncoded_RecordUrlPortal = "RecordUrlPortal: " + case_hrefTextHtmlEncoded;
            var case_hrefTextHtmlEncoded_EditRecordUrlPortal = "EditRecordUrlPortal: " + case_hrefTextHtmlEncoded;

            var agendaItem_hrefTextJsonEncoded_RecordUrlCRM = "RecordUrlCRM: " + agendaItem_hrefTextJsonEncoded;
            var agendaItem_hrefTextJsonEncoded_RecordUrlPortal = "RecordUrlPortal: " + agendaItem_hrefTextJsonEncoded;
            var agendaItem_hrefTextHtmlEncoded_RecordUrlCRM = "RecordUrlCRM: " + agendaItem_hrefTextHtmlEncoded;
            var agendaItem_hrefTextHtmlEncoded_RecordUrlPortal = "RecordUrlPortal: " + agendaItem_hrefTextHtmlEncoded;

            // Test token types RecordUrlCRM , RecordUrlPortal and EditRecordUrlPortal.
            string mailMerge = @"{ ""tokens"": [
                    {     ""token"": ""#CaseReadRecordUrl#""
                        , ""type"": ""RecordUrlCRM""
                        , ""id"": ""incidents(12b97007-8c88-4c78-a121-f27b6424264b)""
                        , ""valStr"": """ + case_hrefTextJsonEncoded_RecordUrlCRM + @"""
                    },
                    {     ""token"": ""#CasePortalReadRecordUrl#""
                        , ""type"": ""RecordUrlPortal""
                        , ""id"": ""incidents(b38d4087-9e8a-4022-92fa-916295fb3c81)""
                        , ""valStr"": """ + case_hrefTextJsonEncoded_RecordUrlPortal + @"""
                    },
                    {     ""token"": ""#CasePortalEditRecordUrl#""
                        , ""type"": ""EditRecordUrlPortal""
                        , ""id"": ""incidents(a808984f-5841-46b9-b43f-12a18b908792)""
                        , ""valStr"": """ + case_hrefTextJsonEncoded_EditRecordUrlPortal + @"""
                    },
                    {     ""token"": ""#AgendaItemReadRecordUrl#""
                        , ""type"": ""RecordUrlCRM""
                        , ""id"": ""hs_agendaitems(58de9e73-510d-ed11-b83c-002248181d77)""
                        , ""valStr"": """ + agendaItem_hrefTextJsonEncoded_RecordUrlCRM + @"""
                    },
                    {     ""token"": ""#AgendaItemPortalReadRecordUrl#""
                        , ""type"": ""RecordUrlPortal""
                        , ""id"": ""hs_agendaitems(92ced117-510d-ed11-b83c-002248181588)""
                        , ""valStr"": """ + agendaItem_hrefTextJsonEncoded_RecordUrlPortal + @"""
                    }
            ] }"; 
            
            
            fakeContext.Initialize(entitiesToPreLoad); // Load the prep db records.

            Debug.WriteLine($"Pre load: records: {ConvertPreLoadedEntitiesToTraceMessage()}");
            Debug.WriteLine($"sender = {sender}");
            Debug.WriteLine($"regarding = {regarding}");
            Debug.WriteLine($"toRecipient = {toRecipient}");
            Debug.WriteLine($"mailMerge = {mailMerge}");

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

            Debug.WriteLine("template.Body = " + template.Body);
            Debug.WriteLine("email.Description = " + email.Description);

            // Check mail merge, i.e. token replacements.
            Assert.Contains(SCAN_APP_BASE_URL, email.Description);
            Assert.Contains(PORTAL_BASE_URL, email.Description);
            Assert.Contains(case_hrefTextHtmlEncoded_RecordUrlCRM, email.Description);
            Assert.Contains(case_hrefTextHtmlEncoded_RecordUrlPortal, email.Description);
            Assert.Contains(case_hrefTextHtmlEncoded_EditRecordUrlPortal, email.Description);
            Assert.Contains(agendaItem_hrefTextHtmlEncoded_RecordUrlCRM, email.Description);
            Assert.Contains(agendaItem_hrefTextHtmlEncoded_RecordUrlPortal, email.Description);

            var expectedHtmlBlock =
                  @"<div>
                        CaseReadRecordUrl: <a href=""https://unify-dev08.crm6.dynamics.com/main.aspx?appid=a38b0c49-c2cc-ec11-a7b6-002248180fcf&amp;pagetype=entityrecord&amp;etn=incident&amp;id=12b97007-8c88-4c78-a121-f27b6424264b"">RecordUrlCRM: CASE: Colorado - SCAN Review - &amp; &quot; &lt; &gt; 10/08/2022</a>
                        <br/>
                        CasePortalReadRecordUrl: <a href=""https://unifydev8partnerportal.powerappsportals.com/SCANTeamCases/SCANTeamCaseForm/?id=b38d4087-9e8a-4022-92fa-916295fb3c81"">RecordUrlPortal: CASE: Colorado - SCAN Review - &amp; &quot; &lt; &gt; 10/08/2022</a>
                        <br/>
                        CasePortalEditRecordUrl: <a href=""https://unifydev8partnerportal.powerappsportals.com/SCAN_Team_Draft_Referral_List/SCAN_Team_Draft_Referral_Form_Edit/?id=a808984f-5841-46b9-b43f-12a18b908792"">EditRecordUrlPortal: CASE: Colorado - SCAN Review - &amp; &quot; &lt; &gt; 10/08/2022</a>
                        <br/>
                        AgendaItemReadRecordUrl: <a href=""https://unify-dev08.crm6.dynamics.com/main.aspx?appid=a38b0c49-c2cc-ec11-a7b6-002248180fcf&amp;pagetype=entityrecord&amp;etn=hs_agendaitem&amp;id=58de9e73-510d-ed11-b83c-002248181d77"">RecordUrlCRM: AGENDA ITEM: TestAgendaItem1 - SCAN Review - &amp; &quot; &lt; &gt; 10/08/2022</a>
                        <br/>
                        AgendaItemPortalReadRecordUrl: <a href=""https://unifydev8partnerportal.powerappsportals.com/SCAN_Team_Meeting_List/SCAN_Team_Meeting_Read/SCAN_Team_Agenda_Item_Read/?id=92ced117-510d-ed11-b83c-002248181588"">RecordUrlPortal: AGENDA ITEM: TestAgendaItem1 - SCAN Review - &amp; &quot; &lt; &gt; 10/08/2022</a>
                    </div";
            Assert.Contains(expectedHtmlBlock, email.Description);

            Debug.WriteLine("Finished");
        }

        [Fact]
        public void PersonWithMissingEmailAddress_Negative()
        {
            // Arrange
            Guid templateId = template.Id;
            string sender = SENDER1;
            string regarding = REGARDING1;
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