using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;

namespace Plugins.Tables.hs_agendaitem
{
    public class AgendaItemBusinessLogic
    {
        private IOrganizationService svc;
        private ITracingService tracer;

        public AgendaItemBusinessLogic(IOrganizationService svc, ITracingService tracer)
        {
            this.svc = svc;
            this.tracer = tracer;
        }

        public void AddAttendees(CSYW.Unify.SCAN.EarlyBoundClasses.hs_agendaitem target, string messageName)
        {
            //Check agenda type is not session break
            if (target.hs_AgendaType != hs_AgendaType.SessionBreak)
            {
                if (messageName.ToUpper() == "CREATE")
                {
                    //Agenda Item is being created for case transfer, attendess need to be pulled from Team Meeting Schedule
                    if (target.hs_AgendaType == hs_AgendaType.SCANCaseTransfer)
                    {
                        AddAttendeesFromTeamMeetingSchedule(target);
                    }
                    //TODO: if Review agenda item then Attendees need to be pulled from parent Agenda Item
                }
                else if (messageName.ToUpper() == "UPDATE" && target.hs_isattendeescreated == true)
                {
                    if (target.hs_Case != null)
                    {
                        AddAttendeesFromTeamMembership(target);
                    }
                    else
                    {
                        AddAttendeesFromTeamMeetingSchedule(target);
                    }
                }
            }
        }

        private void AddAttendeesFromTeamMeetingSchedule(CSYW.Unify.SCAN.EarlyBoundClasses.hs_agendaitem target)
        {
            //Get current team meeting schedule from Team record
            ColumnSet columnSet = new ColumnSet();
            columnSet.AddColumn(Team.Fields.hs_CurrentMeetingSchedule);
            var teamRecord = svc.Retrieve(Team.EntityLogicalName, target.hs_Team.Id, columnSet).ToEntity<Team>();

            QueryExpression tmQuery = new QueryExpression(hs_PortalTeamMembership.EntityLogicalName);
            tmQuery.NoLock = true;
            tmQuery.ColumnSet.AllColumns = true;
            tmQuery.Criteria.AddCondition(hs_PortalTeamMembership.Fields.hs_TeamMeetingSchedule, ConditionOperator.Equal, teamRecord.hs_CurrentMeetingSchedule.Id);
            tmQuery.Criteria.AddCondition(hs_PortalTeamMembership.Fields.StateCode, ConditionOperator.Equal, (int)hs_PortalTeamMembershipState.Active);

            var tmRecords = svc.RetrieveMultiple(tmQuery);
            if (tmRecords != null && tmRecords.Entities.Count > 0)
            {
                foreach (var tm in tmRecords.Entities)
                {
                    var tmRecord = tm.ToEntity<hs_PortalTeamMembership>();
                    hs_attendance newAttendance = new hs_attendance();
                    newAttendance.Id = Guid.NewGuid();
                    if (tmRecord.hs_User != null)
                    {
                        newAttendance.hs_AttendanceFor = hs_attendance_hs_AttendanceFor.DCSYWAttendee;
                        newAttendance.hs_AttendingUser = tmRecord.hs_User;
                    }
                    else
                    {
                        newAttendance.hs_AttendanceFor = hs_attendance_hs_AttendanceFor.ExternalAttendee;
                        newAttendance.hs_Person = tmRecord.hs_Person;
                    }

                    newAttendance.hs_AgendaItem = target.ToEntityReference();
                    newAttendance.hs_Team = tmRecord.hs_Team;
                    newAttendance.hs_Agency = tmRecord.hs_Agency;

                    svc.Create(newAttendance);
                }
            }
        }

        private void AddAttendeesFromTeamMembership(CSYW.Unify.SCAN.EarlyBoundClasses.hs_agendaitem target)
        {

        }
    }
}
