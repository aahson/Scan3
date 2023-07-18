using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;


namespace CSYW.Unify.SCAN.Plugins.Tables.hs_agendaitem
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

        public void AddAttendees(EarlyBoundClasses.hs_agendaitem target)
        {
            tracer.Trace("Plugin execution started for agenda item: " + target.Id);
            tracer.Trace("Agenda Item: " + target.hs_AgendaType.ToString());
            if (target.hs_AgendaType == hs_AgendaType.SCANCaseTransfer)
            {
                AddAttendeesFromTeamMeetingSchedule(target);
            }
            else if (target.hs_AgendaType == hs_AgendaType.NewSCANReferral)
            {
                AddAttendeesFromTeamMeetingSchedule(target);
                if (target.hs_Case != null)
                {
                    AddAttendeesFromAgendaItemorCase(target, true);
                }
            }
            else if (target.hs_AgendaType == hs_AgendaType.SCANReview || target.hs_AgendaType == hs_AgendaType.SCANCaseEscalation)
            {
                AddAttendeesFromAgendaItemorCase(target, false);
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
            tmQuery.ColumnSet = new ColumnSet(hs_PortalTeamMembership.Fields.hs_Person, hs_PortalTeamMembership.Fields.hs_Team,
                hs_PortalTeamMembership.Fields.hs_Agency, hs_PortalTeamMembership.Fields.hs_User, hs_PortalTeamMembership.Fields.hs_Role);
            tmQuery.Criteria.AddCondition(hs_PortalTeamMembership.Fields.hs_TeamMeetingSchedule, ConditionOperator.Equal, teamRecord.hs_CurrentMeetingSchedule.Id);
            tmQuery.Criteria.AddCondition(hs_PortalTeamMembership.Fields.hs_Role, ConditionOperator.NotEqual, (int)hs_Role.NonAttendingTeamMember);
            tmQuery.Criteria.AddCondition(hs_PortalTeamMembership.Fields.StateCode, ConditionOperator.Equal, (int)hs_PortalTeamMembershipState.Active);

            var tmRecords = svc.RetrieveMultiple(tmQuery);
            tracer.Trace("Team Membership records count: " + tmRecords.Entities.Count);
            if (tmRecords != null && tmRecords.Entities.Count > 0)
            {
                foreach (var tm in tmRecords.Entities)
                {
                    var tmRecord = tm.ToEntity<hs_PortalTeamMembership>();
                    hs_attendance newAttendance = new hs_attendance();
                    newAttendance.Id = Guid.NewGuid();
                    newAttendance.hs_AttendanceRole = tmRecord.hs_Role;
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
                    newAttendance.hs_Agency = tmRecord.hs_Agency;
                    newAttendance.hs_AddedtoAppointment = false;
                    newAttendance.hs_AgendaItem = target.ToEntityReference();
                    newAttendance.hs_StatusDetail = hs_AttendanceStatus1.Invited;
                    newAttendance.hs_SendadhocConfidentialityAgreement = false;
                    newAttendance.hs_Team = tmRecord.hs_Team;
                    svc.Create(newAttendance);
                }
            }
        }

        private void AddAttendeesFromAgendaItemorCase(EarlyBoundClasses.hs_agendaitem target, bool isCase)
        {
            //Get Attendees from Agenda Item
            QueryExpression attendeeQuery = new QueryExpression(hs_attendance.EntityLogicalName);
            attendeeQuery.NoLock = true;
            attendeeQuery.ColumnSet = new ColumnSet(hs_attendance.Fields.hs_Agency, hs_attendance.Fields.hs_AgendaItem, hs_attendance.Fields.hs_AttendanceFor,
                hs_attendance.Fields.hs_AttendanceRole, hs_attendance.Fields.hs_AttendingUser, hs_attendance.Fields.hs_AutomaticallyCreated,
                hs_attendance.Fields.hs_Incident, hs_attendance.Fields.hs_name, hs_attendance.Fields.hs_Person, hs_attendance.Fields.hs_position,
                hs_attendance.Fields.hs_ScheduledEnd, hs_attendance.Fields.hs_ScheduledStart, hs_attendance.Fields.hs_SendadhocConfidentialityAgreement,
                hs_attendance.Fields.hs_SendInformationPrivacyDeed, hs_attendance.Fields.hs_StakeholderFullName, hs_attendance.Fields.hs_StatusDetail,
                hs_attendance.Fields.hs_Team, hs_attendance.Fields.hs_TeamMeetingSchedule, hs_attendance.Fields.hs_RecordType, hs_attendance.Fields.hs_ProxiedBy,
                hs_attendance.Fields.hs_OrganisationOther, hs_attendance.Fields.hs_InternalUserProxy, hs_attendance.Fields.hs_AgendaAppointment, hs_attendance.Fields.hs_AddedtoAppointment,
                hs_attendance.Fields.hs_ActualEnd, hs_attendance.Fields.hs_ActualStart);
            if (isCase)
            {
                attendeeQuery.Criteria.AddCondition(hs_attendance.Fields.hs_Incident, ConditionOperator.Equal, target.hs_Case.Id);
                attendeeQuery.Criteria.AddCondition(hs_attendance.Fields.hs_AgendaItem, ConditionOperator.Null);
            }
            else
            {
                attendeeQuery.Criteria.AddCondition(hs_attendance.Fields.hs_AgendaItem, ConditionOperator.Equal, target.hs_sourceagendaitemid.Id);
            }
            attendeeQuery.Criteria.AddCondition(hs_PortalTeamMembership.Fields.StateCode, ConditionOperator.Equal, (int)hs_PortalTeamMembershipState.Active);
            var attendeeRecords = svc.RetrieveMultiple(attendeeQuery);
            tracer.Trace("Attendee records count: " + attendeeRecords.Entities.Count);
            if (attendeeRecords != null && attendeeRecords.Entities.Count > 0)
            {
                foreach (var ar in attendeeRecords.Entities)
                {
                    var attendee = ar.ToEntity<hs_attendance>();
                    attendee.Id = Guid.NewGuid();
                    attendee.hs_AgendaItem = target.ToEntityReference();
                    attendee.hs_StatusDetail = hs_AttendanceStatus1.Invited;
                    if (attendee.hs_AttendanceRole == hs_Role.InvitedStakeholder)
                        attendee.hs_Incident = null;

                    svc.Create(attendee);
                }
            }
        }

        public void AddRecommendationsFromCase(EarlyBoundClasses.hs_agendaitem aItem)
        {
            if (aItem.hs_Case != null)
            {
                Guid caseReference = aItem.hs_Case.Id;
                QueryExpression query = new QueryExpression
                {
                    EntityName = "hs_recommendation",
                    ColumnSet = new ColumnSet("statuscode", "hs_details", "hs_responsibleagencies", "hs_name", "hs_statusrationale",
                                                "hs_doeresponsible", "hs_qpsresponsible", "hs_qhealthresponsible", "hs_dcsywresponsible",
                                                "hs_timeframe","hs_timeframedueby","hs_originatingagendaitem"
                    ),
                    Criteria = new FilterExpression
                    {
                        Conditions =
                        {
                            new ConditionExpression
                            {
                                AttributeName = "hs_case",
                                Operator = ConditionOperator.Equal,
                                Values = { caseReference }
                            },
                            new ConditionExpression
                            {
                                AttributeName = "statuscode",
                                Operator = ConditionOperator.NotEqual,
                                Values = { 717710002 }
                            },
                            new ConditionExpression
                            {
                                AttributeName = "statuscode",
                                Operator = ConditionOperator.NotEqual,
                                Values = { 717710003 }
                            },
                            new ConditionExpression
                            {
                                AttributeName = "statuscode",
                                Operator = ConditionOperator.NotEqual,
                                Values = { 717710004 }
                            },
                            new ConditionExpression
                            {
                                AttributeName = "statuscode",
                                Operator = ConditionOperator.NotEqual,
                                Values = { 717710001 }
                            }
                        }
                    }
                };

                EntityCollection caseRecommendations = svc.RetrieveMultiple(query);

                foreach (Entity recommendation in caseRecommendations.Entities)
                {
                    Entity recommendationDetail = new Entity("hs_recommendationdetail");
                    OptionSetValue rStatus = recommendation.GetAttributeValue<OptionSetValue>("statuscode");
                    recommendationDetail.Attributes.Add("hs_status", rStatus);
                    recommendationDetail.Attributes.Add("hs_name", recommendation.GetAttributeValue<string>("hs_name"));
                    recommendationDetail.Attributes.Add("hs_detail", recommendation.GetAttributeValue<string>("hs_details"));
                    recommendationDetail.Attributes.Add("hs_statusrationale", recommendation.GetAttributeValue<string>("hs_statusrationale"));
                    recommendationDetail.Attributes.Add("hs_doeresponsible", recommendation.GetAttributeValue<bool>("hs_doeresponsible"));
                    recommendationDetail.Attributes.Add("hs_qpsresponsible", recommendation.GetAttributeValue<bool>("hs_qpsresponsible"));
                    recommendationDetail.Attributes.Add("hs_qhealthresponsible", recommendation.GetAttributeValue<bool>("hs_qhealthresponsible"));
                    recommendationDetail.Attributes.Add("hs_dcsywresponsible", recommendation.GetAttributeValue<bool>("hs_dcsywresponsible"));
                    recommendationDetail.Attributes.Add("hs_timeframe", recommendation.GetAttributeValue<bool>("hs_timeframe"));
                    if (recommendation.Contains("hs_timeframedueby"))
                    {
                        recommendationDetail.Attributes.Add("hs_timeframedueby", recommendation.GetAttributeValue<DateTime>("hs_timeframedueby"));
                    }
                    recommendationDetail.Attributes.Add("hs_originatingagendaitem", recommendation.GetAttributeValue<EntityReference>("hs_originatingagendaitem"));
                    recommendationDetail.Attributes.Add("hs_case", new EntityReference("incident", caseReference));
                    recommendationDetail.Attributes.Add("hs_agendaitem", new EntityReference("hs_agendaitem", aItem.Id));
                    recommendationDetail.Attributes.Add("hs_recommendation", new EntityReference("hs_recommendation", recommendation.Id));
                    svc.Create(recommendationDetail);

                }
            }
        }
    }
}