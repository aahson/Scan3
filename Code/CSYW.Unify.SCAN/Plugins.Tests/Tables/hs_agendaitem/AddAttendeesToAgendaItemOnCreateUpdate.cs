using FakeXrmEasy;
using Microsoft.Xrm.Sdk;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;
using Xunit;
using CSYW.Unify.SCAN.EarlyBoundClasses;


namespace Plugins.Tests.Tables.hs_agendaitem
{
    public class AddAttendeesToAgendaItemOnCreateUpdate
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

        public AddAttendeesToAgendaItemOnCreateUpdate()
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

            hs_PortalTeamMembership tm2 = new hs_PortalTeamMembership();
            tm2.Id = Guid.NewGuid();
            tm2.hs_TeamMeetingSchedule = new EntityReference(hs_TeamMeetingPlan.EntityLogicalName, tmpId);
            tm2.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);

            //Case
            Incident incident = new Incident();
            incident.Id = caseId;
            incident.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);

            entities.Add(team);
            entities.Add(tmp);
            entities.Add(tm1);
            entities.Add(tm2);
            entities.Add(incident);
        }

        [Fact]
        public void AddAttendeesForAgendaItemTypeTransfer_Positive()
        {
            //Arrange
            CSYW.Unify.SCAN.EarlyBoundClasses.hs_agendaitem target = new CSYW.Unify.SCAN.EarlyBoundClasses.hs_agendaitem();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            target.hs_AgendaType = hs_AgendaType.SCANCaseTransfer;
            context.Initialize(entities);

            //Act
            AIBL.AddAttendees(target,"CREATE");

            //Assert
            var attendees = from t in context.CreateQuery("hs_attendance") select t;
            Assert.Equal(2,attendees.Count());
        }
    }
}
