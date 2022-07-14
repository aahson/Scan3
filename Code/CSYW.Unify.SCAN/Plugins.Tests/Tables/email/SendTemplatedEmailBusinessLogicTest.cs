using FakeXrmEasy;
using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using Xunit;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using CSYW.Unify.SCAN.Plugins.Tables.email;
using NSubstitute;
using Microsoft.Crm.Sdk.Messages;
using Microsoft.Xrm.Sdk;

namespace CSYW.Unify.SCAN.Plugins.Tests.Tables.email
{
    public class SendTemplatedEmailBusinessLogicTest
    {
        private readonly IOrganizationService adminService;
        private readonly ITracingService tracingService;
        private readonly XrmFakedContext context;
        
        private readonly SendTemplatedEmailBusinessLogic sendEmailBL;

        private readonly Guid TEMPLATE1_ID = new Guid("77170a20-f7e6-ec11-bb3d-0022481800c1"); // Email template "Notify Approver and Referrer of SCAN Rejection"
        private const string SENDER1 = "queues(d4522441-ddd0-ec11-a7b6-0022481800c1)";
        private const string REGARDING1 = "/incidents(289b7f79-ff87-4095-aec9-82ff54d25773)";
        private const string TO_RECIPIENT1 = "systemusers(c8c623b9-59c7-ec11-a7b5-002248180fcf), systemusers(c8c623b9-59c7-ec11-a7b5-002248180fcf)";
        private const bool USE_SHARED_MAILBOX1 = true;

        private readonly Guid ENTITY1_ID = Guid.NewGuid(); 
        private readonly Guid CONTACT1_ID = Guid.NewGuid();

        //Guid templateId;
        //string sender;
        //string regarding;
        //string toRecipient;
        //string ccRecipient;
        //string bccRecipient;
        //string target;
        //string mailMerge;
        //bool useSharedMailbox;

        List <Entity> entitiesToPreLoad = new List<Entity>();
        /*
        Guid personId = Guid.NewGuid();
        Guid accountId = Guid.NewGuid();
        Guid caseId = Guid.NewGuid();
        Guid teamId = Guid.NewGuid();
        Guid tmpId = Guid.NewGuid();
        Guid agendaItemId = Guid.NewGuid();
        */

        public SendTemplatedEmailBusinessLogicTest()
        {
            context = new XrmFakedContext();

            adminService = context.GetOrganizationService();
            tracingService = context.GetFakeTracingService();

            // var fakeResponse = new OrganizationResponse();
            // var organizationServiceFactory = Substitute.For<IOrganizationService>();
            // organizationServiceFactory.Execute(Arg.Any<OrganizationRequest>(c => c.)).Returns(fakeResponse);

            sendEmailBL = new SendTemplatedEmailBusinessLogic(adminService, tracingService); // Business class being tested.

            /////////////////////////////
            // Data setup

            var template = new Template
            {
                Id = TEMPLATE1_ID,
                TemplateTypeCode = "incident",
                Title = "Notify Approver and Referrer of SCAN Rejection",
                Subject = "Notify Approver and Referrer of SCAN Rejection",
                Body = @"
                    <html>
                        <div>REFERRAL REJECTED - A SCAN referral has been rejected</div>
                        <div>A referral you approved has been rejected by a Coordinator:<br></div>
                    </html>
                    "
            };
            entitiesToPreLoad.Add(template);

            var entity = new Entity_Ent()
            {
                Id = ENTITY1_ID,  
                LogicalName1 = "incident",               // Not to be confused with the OOTB LogicalName field which is "entity".
                CollectionName = "incidents"             // Not to be confused with the OOTB LogicalCollectionName field.
            };
            entitiesToPreLoad.Add(entity);

            var contact = new Contact(new // trick to set the read-only field FullName.
            {
                Id = CONTACT1_ID,
                FullName = "TestFirstName TestSurname",
                DoNotEMail = false
            });
            entitiesToPreLoad.Add(contact);
        }

        [Fact]
        public void ParseRegardingObject_Positive()
        {
            // Arrange
            Guid templateId = TEMPLATE1_ID;
            string sender = SENDER1;
            string regarding = REGARDING1;
            string toRecipient = TO_RECIPIENT1;
            string ccRecipient = null;
            string bccRecipient = null;
            string mailMerge = null;
            bool useSharedMailbox = USE_SHARED_MAILBOX1;

            context.Initialize(entitiesToPreLoad); // Load the prep db records.

            var preLoadedEntities = (from q in context.CreateQuery(Entity_Ent.EntityLogicalName).Cast<Entity_Ent>()
                                        //    where q.LogicalCollectionName == logicalCollectionName
                                    select q.CollectionName).ToList();
            var preLoadedEntitiesCvs = String.Join(", ", preLoadedEntities.Select(p => p)); // User friendly format.
            Console.WriteLine("preLoadedEntitiesCvs = "+ preLoadedEntitiesCvs);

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
            //var attendees = (from t in context.CreateQuery("hs_attendance").Cast<hs_attendance>()
            //                 where t.hs_AgendaItem != null && t.hs_AgendaItem.Id == target.Id
            //                 select t).ToList();
            //Assert.Equal(2, attendees.Count);


            //using (var ctx = new XrmServiceContext(service))
            //{
            //    var matches = (from c in ctx.CreateQuery<Contact>()
            //                   where c.FirstName.Equals("Jordi")
            //                   select c).ToList();
            //}

            // EarlyBoundClasses.Email target = new EarlyBoundClasses.Email();
            // target.Id = Guid.NewGuid();
            // target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            // target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            // target.hs_AgendaType = hs_AgendaType.SCANCaseTransfer;

        }

        /*
        [Fact]
        public void AddAttendeesOnCaseAcceptanceWithStakeholders_Positive()
        {
            //Arrange
            EarlyBoundClasses.email target = new EarlyBoundClasses.email();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            target.hs_AgendaType = hs_AgendaType.NewSCANReferral;
            context.Initialize(entities);

            //Act
            AIBL.AddAttendees(target);

            //Assert
            var attendees = (from t in context.CreateQuery("hs_attendance").Cast<hs_attendance>()
                             where t.hs_AgendaItem != null && t.hs_AgendaItem.Id == target.Id
                             select t).ToList();
            Assert.Equal(4, attendees.Count);
        }

        [Fact]
        public void AddAttendeesforReviewAgendaItem_Positive()
        {
            //Arrange
            EarlyBoundClasses.email target = new EarlyBoundClasses.email();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            target.hs_AgendaType = hs_AgendaType.SCANReview;
            target.hs_sourceagendaitemid = new EntityReference(EarlyBoundClasses.email.EntityLogicalName, agendaItemId);
            context.Initialize(entities);

            //Act
            AIBL.AddAttendees(target);

            //Assert
            var attendees = (from t in context.CreateQuery("hs_attendance").Cast<hs_attendance>()
                             where t.hs_AgendaItem != null && t.hs_AgendaItem.Id == target.Id
                             select t).ToList();
            Assert.Equal(2, attendees.Count);
        }

        [Fact]
        public void AddAttendeesforEscalatedAgendaItem_Positive()
        {
            //Arrange
            EarlyBoundClasses.email target = new EarlyBoundClasses.email();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            target.hs_AgendaType = hs_AgendaType.SCANCaseEscalation;
            target.hs_sourceagendaitemid = new EntityReference(EarlyBoundClasses.email.EntityLogicalName, agendaItemId);
            context.Initialize(entities);

            //Act
            AIBL.AddAttendees(target);

            //Assert
            var attendees = (from t in context.CreateQuery("hs_attendance").Cast<hs_attendance>()
                             where t.hs_AgendaItem != null && t.hs_AgendaItem.Id == target.Id
                             select t).ToList();
            Assert.Equal(2, attendees.Count);
        }
        */

    }
}
