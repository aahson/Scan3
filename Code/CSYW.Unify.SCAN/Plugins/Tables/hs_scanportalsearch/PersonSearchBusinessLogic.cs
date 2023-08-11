using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Diagnostics.Eventing.Reader;
using System.Text.Json.Nodes;


namespace CSYW.Unify.SCAN.Plugins.Tables.hs_scanportalsearch

{
    public class PersonSearchBusinessLogic
    {
        private IOrganizationService svc;
        private ITracingService tracer;

        public PersonSearchBusinessLogic(IOrganizationService svc, ITracingService tracer)
        {
            this.svc = svc;
            this.tracer = tracer;
        }

        public void InitializeSearchRecord(EarlyBoundClasses.Hs_ScanPortalSearch target)
        {
            tracer.Trace("Plugin execution started for portal person search: " + target.Id);
            tracer.Trace("Person Search ID: " + target.Hs_ScanPortalSearchId.ToString());
            tracer.Trace("Action ID: " + target.Hs_Action.ToString());
            if (target.Hs_Action.ToString() == "Search")
            {
                string jsonString = target.Hs_SeArcHsQuery;
                JsonNode searchQuery = JsonNode.Parse(jsonString);

                string parameters = "";

                foreach (var n in searchQuery.AsObject())
                {
                    if (n.Value.ToString() != "")
                    {
                        parameters = parameters + "<condition attribute = '" + n.Key + "' operator=" +
                            " 'eq' value = '" + n.Value.ToString() + "' /> ";
                    }
                }
                tracer.Trace(parameters);
                string firstname = (string)searchQuery["firstname"];
                string middlename = (string)searchQuery["middlename"];
                string lastname = (string)searchQuery["lastname"];
                string hs_birthdate = (string)searchQuery["hs_birthdate"];
                string username = (string)searchQuery["username"];

                string fetchXML = @"<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>
                                <entity name='contact'>
                                <attribute name='firstname' />
                                <attribute name='middlename' />
                                <attribute name='lastname' />
                                <attribute name='hs_birthdate' />
                                <attribute name='contactid' />
                                <attribute name='hs_personid' />
                                <attribute name='hs_sexref' />    
                                <filter type='and'>" + parameters + "</filter></entity></fetch>";

                EntityCollection people = svc.RetrieveMultiple(new FetchExpression(fetchXML));
                // target.Hs_User = username;
                target.Hs_SearchResults = ConsolidateSearchResults(people);
            }


        }

        public string ConsolidateSearchResults(EntityCollection people)
        {
            string jsonResponse = "";
            int i = 0; int countFound = 0;
            int resultCount = people.Entities.Count;
            jsonResponse = "[";
            if (resultCount > 0)
            {
                while (i < resultCount)
                {
                    EarlyBoundClasses.Contact person = (EarlyBoundClasses.Contact)people.Entities[i];
                    tracer.Trace("Result consolidation.");
                    if (ExistsAsSubChildOrInvolvedPerson(person.ContactId.ToString()))
                    {
                        if (countFound != 0)
                        {
                            jsonResponse += ",";
                        }
                        string gender = "";
                        if (person.hs_sexref != null)
                        {
                            Entity genderRef = svc.Retrieve("hs_genderreference", person.hs_sexref.Id, new ColumnSet(true));
                           // gender = person.hs_sexref.Id.ToString();
                            if (genderRef.Contains("hs_name"))
                            {
                                gender = genderRef.Attributes["hs_name"].ToString();
                            }

                        }

                        jsonResponse += "{";
                        jsonResponse += "\"firstname\":" + "\"" + person.FirstName + "\"," +
                                        "\"middlename\":" + "\"" + person.MiddleName + "\"," +
                                        "\"lastname\":" + "\"" + person.LastName + "\"," +
                                        "\"hs_birthdate\":" + "\"" + person.hs_Birthdate + "\"," +
                                        "\"hs_sexref\":" + "\"" + gender + "\"," +
                                        "\"contactid\":" + "\"" + person.ContactId + "\"," +
                                        "\"hs_personid\":" + "\"" + person.hs_PersonID + "\"";
                        jsonResponse += "}";
                        countFound++;
                    }
                    i++;
                }
                jsonResponse = jsonResponse + "]";
            }
            else
            {
                jsonResponse = "[]";
            }

            return jsonResponse;
        }

        public bool CheckSCANReferralIsAccepted(string referralId)
        {
            ConditionExpression referralCondition1 = new ConditionExpression();
            referralCondition1.AttributeName = "incidentid";
            referralCondition1.Operator = ConditionOperator.Equal;
            referralCondition1.Values.Add(referralId);

            //State is not Cancelled
            ConditionExpression referralCondition2 = new ConditionExpression();
            referralCondition2.AttributeName = "statecode";
            referralCondition2.Operator = ConditionOperator.NotEqual;
            referralCondition2.Values.Add("2");

            //Case type is Scan Referral
            ConditionExpression referralCondition3 = new ConditionExpression();
            referralCondition2.AttributeName = "casetypecode";
            referralCondition2.Operator = ConditionOperator.Equal;
            referralCondition2.Values.Add("1");

            //Case is not a Family case
            ConditionExpression referralCondition4 = new ConditionExpression();
            referralCondition4.AttributeName = "hs_casescope";
            referralCondition4.Operator = ConditionOperator.Equal;
            referralCondition4.Values.Add("717710000");

            //Status is either In Progress, Closed or Completed
            ConditionExpression referralCondition5 = new ConditionExpression();
            referralCondition5.AttributeName = "statuscode";
            referralCondition5.Operator = ConditionOperator.In;
            referralCondition5.Values.Add("1");
            referralCondition5.Values.Add("717710011");
            referralCondition5.Values.Add("717710018");

            //Case is type family child case
            ConditionExpression caseCondition2 = new ConditionExpression();
            caseCondition2.AttributeName = "hs_casescope";
            caseCondition2.Operator = ConditionOperator.Equal;
            caseCondition2.Values.Add(717710000);



            FilterExpression referralFilter = new FilterExpression();
            referralFilter.Conditions.Add(referralCondition1);
            referralFilter.Conditions.Add(referralCondition2);
            referralFilter.Conditions.Add(referralCondition3);

            QueryExpression referralQuery = new QueryExpression("incident");
            referralQuery.ColumnSet.AddColumns("incidentid");
            referralQuery.Criteria.AddFilter(referralFilter);

            EntityCollection referral = svc.RetrieveMultiple(referralQuery);
            if(referral.Entities.Count>0)
            {
                return true;
            }
            else
            { 
                return false; 
            }


        }
        public EntityCollection RetrieveInvolvedPersonRecords(string contactId)
        {
            //Involved person record has this person as the hs_person
            ConditionExpression involvedPersonCondition1 = new ConditionExpression();
            involvedPersonCondition1.AttributeName = "hs_person";
            involvedPersonCondition1.Operator = ConditionOperator.Equal;
            involvedPersonCondition1.Values.Add(contactId);

            //Involved person record is activated
            ConditionExpression involvedPersonCondition2 = new ConditionExpression();
            involvedPersonCondition2.AttributeName = "statecode";
            involvedPersonCondition2.Operator = ConditionOperator.Equal;
            involvedPersonCondition2.Values.Add(0);

            //Case field is populated
            ConditionExpression involvedPersonCondition3 = new ConditionExpression();
            involvedPersonCondition3.AttributeName = "hs_case";
            involvedPersonCondition3.Operator = ConditionOperator.NotNull;

            //Adding conditions
            FilterExpression involvedPersonFilter = new FilterExpression();
            involvedPersonFilter.Conditions.Add(involvedPersonCondition1);
            involvedPersonFilter.Conditions.Add(involvedPersonCondition2);
            involvedPersonFilter.Conditions.Add(involvedPersonCondition3);

            tracer.Trace("After adding Involved Person conditions for:" + contactId);

            QueryExpression involvedPersonQuery = new QueryExpression("hs_involvedperson");
            involvedPersonQuery.ColumnSet.AddColumns("hs_involvedpersonid", "hs_case");
            involvedPersonQuery.Criteria.AddFilter(involvedPersonFilter);

            return svc.RetrieveMultiple(involvedPersonQuery);

        }

        public EntityCollection RetrieveSubjectChildRecords(string contactId)
        {
            //Case has this person as the subjectchild 
            ConditionExpression caseCondition1 = new ConditionExpression();
            caseCondition1.AttributeName = "hs_subjectchild";
            caseCondition1.Operator = ConditionOperator.Equal;
            caseCondition1.Values.Add(contactId);

            //Case is type subject child case
            ConditionExpression caseCondition2 = new ConditionExpression();
            caseCondition2.AttributeName = "hs_casescope";
            caseCondition2.Operator = ConditionOperator.Equal;
            caseCondition2.Values.Add(717710001);

            //Subject Child record is activated
            ConditionExpression caseCondition3 = new ConditionExpression();
            caseCondition3.AttributeName = "statecode";
            caseCondition3.Operator = ConditionOperator.Equal;
            caseCondition3.Values.Add(0);

            //Parent Case is populated
            ConditionExpression caseCondition4 = new ConditionExpression();
            caseCondition4.AttributeName = "parentcaseid";
            caseCondition4.Operator = ConditionOperator.NotNull;

            FilterExpression caseFilter = new FilterExpression();
            caseFilter.Conditions.Add(caseCondition1);
            caseFilter.Conditions.Add(caseCondition2);
            caseFilter.Conditions.Add(caseCondition3);
            caseFilter.Conditions.Add(caseCondition4);

            tracer.Trace("After adding SC conditions for Contact ID: " + contactId);

            QueryExpression caseQuery = new QueryExpression("incident");
            caseQuery.ColumnSet.AddColumns("contactid", "parentcaseid");
            caseQuery.Criteria.AddFilter(caseFilter);

            return svc.RetrieveMultiple(caseQuery);


        }
        public bool ExistsAsSubChildOrInvolvedPerson(string contactId)
        {
            
            EntityCollection involvedPersonResults = RetrieveInvolvedPersonRecords(contactId);
            tracer.Trace("Count of IP records" + involvedPersonResults.Entities.Count);

            if (involvedPersonResults.Entities.Count > 0)
            {
                int itr = 0;
                //Check if any Involved Person record for this person is linked to an Accepted case, include if yes
                while (itr<involvedPersonResults.Entities.Count)
                {
                    
                    if (this.CheckSCANReferralIsAccepted(involvedPersonResults.Entities[itr].Attributes["hs_case"].ToString()) == true)
                        return true; 
                    
                    itr++;

                }
               
            }
            else
            {
               

                EntityCollection subjectChildResults = RetrieveSubjectChildRecords(contactId);
                tracer.Trace("Count of SC records:" + subjectChildResults.Entities.Count);

                //If Subject Child for this person are linked to an Accepted Case, include in result set
                if (subjectChildResults.Entities.Count > 0)
                {
                    int itr = 0;
                    while (itr < subjectChildResults.Entities.Count)
                    {
                        if (this.CheckSCANReferralIsAccepted(subjectChildResults.Entities[itr].Attributes["parentcaseid"].ToString()) == true)
                            return true;

                        itr++;

                    }
                }
                else
                {
                    //Neither an Involved Person or a Subject Child, exclude from result set
                    return false;
                }
            }

            return false;
        }




    }
}