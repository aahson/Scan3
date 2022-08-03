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

namespace CSYW.Unify.SCAN.Plugins.Tests.Tables.hs_conditionsaddressed
{
    public class CreateConditionsAddressedOnCreate
    {
        IOrganizationService orgService;
        ITracingService trace;
        XrmFakedContext context;
        Plugins.Tables.hs_conditionsaddressed.ConditionsAddressedBusinessLogic CABL;
        List<Entity> entities = new List<Entity>();
        Guid personId = Guid.NewGuid();
        Guid accountId = Guid.NewGuid();
        Guid caseId = Guid.NewGuid();
        Guid teamId = Guid.NewGuid();
        Guid tmpId = Guid.NewGuid();
        Guid agendaItemId = Guid.NewGuid();

        public CreateConditionsAddressedOnCreate()
        {
            context = new XrmFakedContext();

            orgService = context.GetOrganizationService();
            trace = context.GetFakeTracingService();

            CABL = new Plugins.Tables.hs_conditionsaddressed.ConditionsAddressedBusinessLogic(orgService, trace);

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

            //Agenda Item
            EarlyBoundClasses.hs_agendaitem agendaItem = new EarlyBoundClasses.hs_agendaitem();
            agendaItem.Id = agendaItemId;
            agendaItem.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            agendaItem.hs_Team = new EntityReference(Team.EntityLogicalName, teamId);
            agendaItem.hs_AgendaType = hs_AgendaType.SCANCaseTransfer;

            entities.Add(team);
            entities.Add(incident);
            entities.Add(agendaItem);
        }

        [Fact]
        public void CheckJSONDeserialisation()
        {
            //Arrange
            EarlyBoundClasses.hs_ConditionsAddressed target = new EarlyBoundClasses.hs_ConditionsAddressed();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_AgendaItem = new EntityReference(EarlyBoundClasses.hs_agendaitem.EntityLogicalName, caseId);
            target.hs_conditiontypes = "[" +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"efac4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Abuse linked to cultural practices\"}," +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"f3ac4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Child exhibiting controlling / violent behaviour\"}," +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"f7ac4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Child trafficking\"}," +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"edac4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Absent child\"}," +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"70cb5203-cdec-ea11-a815-000d3acb4083\",\"_name\":\"Missing child\"}," +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"1aad4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Suicide, self-harm, mental health concerns - parent\"}," +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"1cad4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Unborn child - pregnant woman requires support\"}," +
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"03ad4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Other, please specify\"}" +
                "]";
            target.hs_Details = "Other test";
            entities.Add(target);
            context.Initialize(entities);

            //Act
            CABL.CreateConditionsAddressed(target);

            //Assert
            var conditions = (from t in context.CreateQuery("hs_conditionsaddressed").Cast<hs_ConditionsAddressed>()
                             select t).ToList();
            Assert.Equal(8, conditions.Count);
            Assert.Equal("Other test", conditions[7].hs_Details);
        }

        [Fact]
        public void CheckForConditionOther()
        {
            //Arrange
            EarlyBoundClasses.hs_ConditionsAddressed target = new EarlyBoundClasses.hs_ConditionsAddressed();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_AgendaItem = new EntityReference(EarlyBoundClasses.hs_agendaitem.EntityLogicalName, caseId);
            target.hs_Details = "Other condition selected";
            target.hs_conditiontypes = "[" +                
                "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"03ad4649-d25d-ea11-a811-000d3ad0702d\",\"_name\":\"Other, please specify\"}" +
                "]";
            entities.Add(target);
            context.Initialize(entities);

            //Act
            CABL.CreateConditionsAddressed(target);

            //Assert
            var conditions = (from t in context.CreateQuery("hs_conditionsaddressed").Cast<hs_ConditionsAddressed>()
                                  //where t.hs_AgendaItem != null && t.Id != target.Id
                              select t).ToList();
            Assert.Single(conditions);
            Assert.Equal("Other condition selected", conditions[0].hs_Details);
            Assert.NotNull(conditions[0].hs_ConditionType);

        }

        [Fact]
        public void CheckForConditionNOTOther()
        {
            //Arrange
            EarlyBoundClasses.hs_ConditionsAddressed target = new EarlyBoundClasses.hs_ConditionsAddressed();
            target.Id = Guid.NewGuid();
            target.hs_Case = new EntityReference(Incident.EntityLogicalName, caseId);
            target.hs_AgendaItem = new EntityReference(EarlyBoundClasses.hs_agendaitem.EntityLogicalName, caseId);
            target.hs_Details = "Other condition selected";
            target.hs_conditiontypes = "[" +
                 "{\"_etn\":\"hs_addressedconditiontype\",\"_id\":\"70cb5203-cdec-ea11-a815-000d3acb4083\",\"_name\":\"Missing child\"}" +
                "]";
            entities.Add(target);
            context.Initialize(entities);

            //Act
            CABL.CreateConditionsAddressed(target);

            //Assert
            var conditions = (from t in context.CreateQuery("hs_conditionsaddressed").Cast<hs_ConditionsAddressed>()
                                  //where t.hs_AgendaItem != null && t.Id != target.Id
                              select t).ToList();
            Assert.Single(conditions);
            Assert.Empty(conditions[0].hs_Details);
            Assert.NotNull(conditions[0].hs_ConditionType);

        }
    }
}
