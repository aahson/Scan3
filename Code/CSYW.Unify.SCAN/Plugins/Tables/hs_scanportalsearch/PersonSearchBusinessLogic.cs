using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Security.Cryptography.X509Certificates;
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

        public string FormulatePersonFetchXMLQuery(JsonNode searchQuery)
        {
            string parameters = "";
            foreach (var n in searchQuery.AsObject())
            {
                if (n.Value.ToString() != "")
                {
                    if (n.Key == "firstname" || n.Key == "middlename" || n.Key == "lastname")
                    {
                        parameters = parameters + "<condition attribute = '" + n.Key + "' operator=" +
                           " 'like' value = '" + n.Value.ToString() + "%' /> ";

                    }
                    else
                    {
                        parameters = parameters + "<condition attribute = '" + n.Key + "' operator=" +
                             " 'eq' value = '" + n.Value.ToString() + "' /> ";

                    }
                }
            }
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

            tracer.Trace(fetchXML);
            return fetchXML;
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
                string govspi = (string)searchQuery["govspi"];
                string agencyrefnumber = (string)searchQuery["agencyrefnumber"];
                /*  string address1_line1 = (string)searchQuery["address1_line1"];
                string address1_city = (string)searchQuery["address1_city"];
                string address1_postalcode = (string)searchQuery["address1_postalcode"];//
      
                // string hs_otherreferencenumbers = (string)searchQuery["hs_otherreferencenumbers"];*/

                string personFetchXML = FormulatePersonFetchXMLQuery(searchQuery);
                EntityCollection people = svc.RetrieveMultiple(new FetchExpression(personFetchXML));
                target.Hs_SearchResults = ConsolidateSearchResults(people,govspi,agencyrefnumber);
            }


        }

        public string ConsolidateSearchResults(EntityCollection people,string govSpi, string agencyRef)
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
                    if (ExistsAsSubChildOrInvolvedPerson(person.ContactId.ToString(), govSpi, agencyRef))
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

        public int FoundAsInvolvedPerson(string contactId)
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
            involvedPersonQuery.ColumnSet.AddColumns("hs_involvedpersonid");
            involvedPersonQuery.Criteria.AddFilter(involvedPersonFilter);

            EntityCollection involvedPersonResults = svc.RetrieveMultiple(involvedPersonQuery);
            tracer.Trace("Count of IP records" + involvedPersonResults.Entities.Count);

            return involvedPersonResults.Entities.Count;

        }

        public int FoundAsSubjectChild(string contactId,string govSpi, string agencyRefNumber)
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

            //GoveSpi is in search criteria
            ConditionExpression caseCondition5;
            if (govSpi!="")
            {
                caseCondition5 = new ConditionExpression();
                caseCondition5.AttributeName = "";
                caseCondition5.Operator = ConditionOperator.Equal;
                caseCondition5.Values.Add(govSpi);
                caseFilter.Conditions.Add(caseCondition5);

            }
            //Agency Reference is in search criteria
            ConditionExpression caseCondition6; 
            if (agencyRefNumber != "")
            {
                caseCondition6 = new ConditionExpression();
                caseCondition6.AttributeName = "";
                caseCondition6.Operator = ConditionOperator.Equal;
                caseCondition6.Values.Add(agencyRefNumber);
                caseFilter.Conditions.Add(caseCondition6);

            }

            
            caseFilter.Conditions.Add(caseCondition1);
            caseFilter.Conditions.Add(caseCondition2);
            caseFilter.Conditions.Add(caseCondition3);
            caseFilter.Conditions.Add(caseCondition4);

            tracer.Trace("After adding SC conditions for Contact ID: " + contactId);

            QueryExpression caseQuery = new QueryExpression("incident");
            caseQuery.ColumnSet.AddColumns("contactid");
            caseQuery.Criteria.AddFilter(caseFilter);

            EntityCollection caseResults = svc.RetrieveMultiple(caseQuery);
            tracer.Trace("Count of SC records:" + caseResults.Entities.Count);

            return caseResults.Entities.Count;
        }

            public bool ExistsAsSubChildOrInvolvedPerson(string contactId,string govSpi,string agencyRefNumber)
        {
           

            //If this person is Involved person, include in result set
            if (FoundAsInvolvedPerson (contactId)> 0)
            {
                return true;
            }
            else
            {
                //If this person exists as a Subject Child, include in result set
                if (FoundAsSubjectChild(contactId,govSpi,agencyRefNumber) > 0)
                {
                    return true;
                }
                else
                {
                    //Neither an Involved Person or a Subject Child, exclude from result set
                    return false;
                }
            }


        }




    }
}