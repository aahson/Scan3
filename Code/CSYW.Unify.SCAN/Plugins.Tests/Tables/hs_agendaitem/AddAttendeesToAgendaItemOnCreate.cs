using FakeXrmEasy;
using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using Xunit;
using CSYW.Unify.SCAN.EarlyBoundClasses;



namespace CSYW.Unify.SCAN.Plugins.Tests.Tables.hs_agendaitem
{
    public class AddAttendeesToAgendaItemOnCreate
    {
        IOrganizationService orgService;
        ITracingService trace;
        XrmFakedContext context;
        Plugins.Tables.hs_agendaitem.AgendaItemBusinessLogic AIBL;
        List<Entity> entities = new List<Entity>();
        Guid personId = Guid.NewGuid();
        Guid accountId = Guid.NewGuid();
        Guid caseId = Guid.NewGuid();
        Guid teamId = Guid.NewGuid();
        Guid tmpId = Guid.NewGuid();
        Guid agendaItemId = Guid.NewGuid();

        public AddAttendeesToAgendaItemOnCreate()
        {
            context = new XrmFakedContext();

            orgService = context.GetOrganizationService();
            trace = context.GetFakeTracingService();

            AIBL = new Plugins.Tables.hs_agendaitem.AgendaItemBusinessLogic(orgService,trace);

            //Data setup
            //Team
            Team team = new Team();
            team.Id = teamId;
            team.Name = "Test Team SCAN";
            team.hs_CurrentMeetingSchedule = new EntityReference(hs_TeamMeetingPlan.EntityLogicalName, tmpId);

            //Case
            Incident incident = new Incident();
            incident.Id = caseId;
            incident.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);

            //User
            //TODO

            //Team meeting schedule
            hs_TeamMeetingPlan tmp = new hs_TeamMeetingPlan();
            tmp.Id = tmpId;
            tmp.hs_Name = "Test Team Meeting Schedule";
            tmp.hs_SCANTeam = new EntityReference(Team.EntityLogicalName,teamId);

            //Team membership
            hs_PortalTeamMembership tm1 = new hs_PortalTeamMembership();
            tm1.Id = Guid.NewGuid();
            tm1.hs_TeamMeetingSchedule = new EntityReference(hs_TeamMeetingPlan.EntityLogicalName, tmpId);
            tm1.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            tm1.hs_Role = hs_Role.CoreMember;

            hs_PortalTeamMembership tm2 = new hs_PortalTeamMembership();
            tm2.Id = Guid.NewGuid();
            tm2.hs_TeamMeetingSchedule = new EntityReference(hs_TeamMeetingPlan.EntityLogicalName, tmpId);
            tm2.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            tm2.hs_Role = hs_Role.Coordinator;

            hs_PortalTeamMembership tm3 = new hs_PortalTeamMembership();
            tm3.Id = Guid.NewGuid();
            tm3.hs_TeamMeetingSchedule = new EntityReference(hs_TeamMeetingPlan.EntityLogicalName, tmpId);
            tm3.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            tm3.hs_Role = hs_Role.NonAttendingTeamMember;

            //Invited Stakeholders for case
            hs_attendance atCase1 = new hs_attendance();
            atCase1.Id = Guid.NewGuid();
            atCase1.hs_Incident = new EntityReference(Incident.EntityLogicalName, caseId);
            atCase1.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);

            hs_attendance atCase2 = new hs_attendance();
            atCase2.Id = Guid.NewGuid();
            atCase2.hs_Incident = new EntityReference(Incident.EntityLogicalName, caseId);
            atCase2.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);

            //Agenda Item
            EarlyBoundClasses.hs_agendaitem agendaItem = new EarlyBoundClasses.hs_agendaitem();
            agendaItem.Id = agendaItemId;
            agendaItem.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            agendaItem.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            agendaItem.hs_AgendaType = hs_AgendaType.SCANCaseTransfer;

            //Attendees for Agenda Item
            hs_attendance atAgenda1 = new hs_attendance();
            atAgenda1.Id = Guid.NewGuid();
            atAgenda1.hs_Incident = new EntityReference(Incident.EntityLogicalName, caseId);
            atAgenda1.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            atAgenda1.hs_AgendaItem = new EntityReference(EarlyBoundClasses.hs_agendaitem.EntityLogicalName, agendaItemId);

            hs_attendance atAgenda2 = new hs_attendance();
            atAgenda2.Id = Guid.NewGuid();
            atAgenda2.hs_Incident = new EntityReference(Incident.EntityLogicalName, caseId);
            atAgenda2.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            atAgenda2.hs_AgendaItem = new EntityReference(EarlyBoundClasses.hs_agendaitem.EntityLogicalName, agendaItemId);

            entities.Add(team);
            entities.Add(tmp);           
            entities.Add(incident);
            entities.Add(tm1);
            entities.Add(tm2);
            entities.Add(tm3);
            entities.Add(atCase1);
            entities.Add(atCase2);
            entities.Add(agendaItem);
            entities.Add(atAgenda1);
            entities.Add(atAgenda2);
        }

        [Fact]
        public void AddAttendeesForAgendaItemTypeTransfer_Positive()
        {
            //Arrange
            EarlyBoundClasses.hs_agendaitem target = new EarlyBoundClasses.hs_agendaitem();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            target.hs_AgendaType = hs_AgendaType.SCANCaseTransfer;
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
        public void AddAttendeesOnCaseAcceptanceWithStakeholders_Positive()
        {
            //Arrange
            EarlyBoundClasses.hs_agendaitem target = new EarlyBoundClasses.hs_agendaitem();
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
            EarlyBoundClasses.hs_agendaitem target = new EarlyBoundClasses.hs_agendaitem();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            target.hs_AgendaType = hs_AgendaType.SCANReview;
            target.hs_sourceagendaitemid = new EntityReference(EarlyBoundClasses.hs_agendaitem.EntityLogicalName, agendaItemId);
            context.Initialize(entities);

            //Act
            AIBL.AddAttendees(target);

            //Assert
            var attendees = (from t in context.CreateQuery("hs_attendance").Cast<hs_attendance>()
                             where t.hs_AgendaItem != null && t.hs_AgendaItem.Id == target.Id
                             select t).ToList();
            Assert.Equal(2, attendees.Count);
            foreach (var attendee in attendees)
            {
                Assert.Equal((int)hs_AttendanceStatus1.Invited, (int)attendee.hs_StatusDetail);
            }
        }

        [Fact]
        public void AddAttendeesforEscalatedAgendaItem_Positive()
        {
            //Arrange
            EarlyBoundClasses.hs_agendaitem target = new EarlyBoundClasses.hs_agendaitem();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            target.hs_AgendaType = hs_AgendaType.SCANCaseEscalation;
            target.hs_sourceagendaitemid = new EntityReference(EarlyBoundClasses.hs_agendaitem.EntityLogicalName, agendaItemId);
            context.Initialize(entities);

            //Act
            AIBL.AddAttendees(target);

            //Assert
            var attendees = (from t in context.CreateQuery("hs_attendance").Cast<hs_attendance>()
                             where t.hs_AgendaItem != null && t.hs_AgendaItem.Id == target.Id
                             select t).ToList();
            Assert.Equal(2, attendees.Count);
            foreach (var attendee in attendees)
            {
                Assert.Equal((int)hs_AttendanceStatus1.Invited, (int)attendee.hs_StatusDetail);
            }
        }
    }
}
