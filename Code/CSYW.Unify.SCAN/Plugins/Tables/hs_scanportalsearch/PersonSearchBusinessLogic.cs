using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System.IdentityModel.Metadata;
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
            //tracer.Trace("Plugin execution started for portal person search: " + target.Id);
            // tracer.Trace("Person Search ID: " + target.Hs_ScanPortalSearchId.ToString());
            // OptionSetValue stateType = (OptionSetValue)target.Attributes["hs_ction"];
            //string sState = stateType.Value.ToString();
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

                string firstname = (string)searchQuery["firstname"];
                string middlename = (string)searchQuery["middlename"];
                string lastname = (string)searchQuery["lastname"];
                string hs_dob = (string)searchQuery["hs_dob"];
                string govspi = (string)searchQuery["govspi"];
                string agencyrefnumber = (string)searchQuery["agencyrefnumber"];
                string address1_line1 = (string)searchQuery["address1_line1"];
                string address1_city = (string)searchQuery["address1_city"];
                string address1_postalcode = (string)searchQuery["address1_postalcode"];//
                string hs_calculatedage = (string)searchQuery["hs_calculatedage"];
                string hs_sex = (string)searchQuery["hs_sex"];
                string hs_otherreferencenumbers = (string)searchQuery["hs_otherreferencenumbers"];
                string username = (string)searchQuery["username"];

                string fetchXML = @"<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>
                                <entity name='contact'>
                                <attribute name='firstname' />
                                <attribute name='middlename' />
                                <attribute name='lastname' />
                                <attribute name='hs_dob' />
                                <attribute name='contactid' />
                                <attribute name='hs_personid' />
                                <attribute name='hs_sex' />    
                                <filter type='and'>" + parameters + "</filter></entity></fetch>";

                EntityCollection people = svc.RetrieveMultiple(new FetchExpression(fetchXML));
               // target.Hs_User = username;
                target.Hs_SearchResults = ConsolidateSearchResults(people);
            }
            else
            {


            }
     
           // target.Hs_SearchResults = fetchXML;
        }

        public string ConsolidateSearchResults(EntityCollection people)
        {
            string jsonResponse = "";
            int i = 0;
            int resultCount = people.Entities.Count;
            jsonResponse = "[";
            if (resultCount > 0)
            {
                while (i < resultCount)
                {
                    EarlyBoundClasses.Contact person = (EarlyBoundClasses.Contact)people.Entities[i];
                    tracer.Trace("About to start consolidation");
                    if (ExistsAsSubChildOrInvolvedPerson(person.ContactId.ToString()))
                    {
                        if (i != 0)
                        {
                            jsonResponse += ",";
                        }
                        jsonResponse += "{";
                        jsonResponse += "\"firstname\":" + "\"" + person.FirstName + "\"," +
                                        "\"middlename\":" + "\"" + person.MiddleName + "\"," +
                                        "\"lastname\":" + "\"" + person.LastName + "\"," +
                                        "\"hs_dob\":" + "\"" + person.hs_DOB + "\"," +
                                        "\"hs_sex\":" + "\"" + person.hs_Sex + "\"," +
                                        "\"contactid\":" + "\"" + person.ContactId + "\"," +
                                        "\"hs_personid\":" + "\"" + person.hs_PersonID + "\"";
                        jsonResponse += "}";
                    }
                    i++;
                }
                jsonResponse = jsonResponse + "]";
            }
            else
            {
                jsonResponse = "no results found";
            }
            
            //jsonResponse = "Total results "+ people.Entities.Count + "----"+jsonResponse;
            return jsonResponse;
        }

        public bool ExistsAsSubChildOrInvolvedPerson(string contactId)
        { 
            ConditionExpression involvedPersonCondition1 = new ConditionExpression();
            involvedPersonCondition1.AttributeName = "hs_person";
            involvedPersonCondition1.Operator = ConditionOperator.Equal;
            involvedPersonCondition1.Values.Add(contactId);
            tracer.Trace("After adding Involved Person condition");
         
            ConditionExpression involvedPersonCondition2 = new ConditionExpression();
            involvedPersonCondition2.AttributeName = "statecode";
            involvedPersonCondition2.Operator = ConditionOperator.Equal;
            involvedPersonCondition2.Values.Add(0);

            FilterExpression involvedPersonFilter = new FilterExpression();
            involvedPersonFilter.Conditions.Add(involvedPersonCondition1);
            involvedPersonFilter.Conditions.Add(involvedPersonCondition2);

            QueryExpression involvedPersonQuery = new QueryExpression("hs_involvedperson");
            involvedPersonQuery.ColumnSet.AddColumns("hs_involvedpersonid");
            involvedPersonQuery.Criteria.AddFilter(involvedPersonFilter);
            EntityCollection involvedPersonResults = svc.RetrieveMultiple(involvedPersonQuery);
            tracer.Trace("Count of IP records" + involvedPersonResults.Entities.Count);
            if (involvedPersonResults.Entities.Count > 0)
            {              
                return true;
            }
            else
            {
                tracer.Trace("Inside checking the Case records for " + contactId);
                ConditionExpression caseCondition1 = new ConditionExpression();
                caseCondition1.AttributeName = "hs_subjectchild";
                caseCondition1.Operator = ConditionOperator.Equal;
                caseCondition1.Values.Add(contactId);

            //    ConditionExpression caseCondition2 = new ConditionExpression();
              //  caseCondition2.AttributeName = "hs_casescope";
               // caseCondition2.Operator = ConditionOperator.Equal;
               // caseCondition2.Values.Add(717710001);

                ConditionExpression caseCondition3 = new ConditionExpression();
                caseCondition3.AttributeName = "statecode";
                caseCondition3.Operator = ConditionOperator.Equal;
                caseCondition3.Values.Add(0);

                FilterExpression caseFilter = new FilterExpression();
                caseFilter.Conditions.Add(caseCondition1);
               // caseFilter.Conditions.Add(caseCondition2);
                //caseFilter.Conditions.Add(caseCondition3);

                QueryExpression caseQuery = new QueryExpression("incident");
                caseQuery.ColumnSet.AddColumns("contactid");
                caseQuery.Criteria.AddFilter(caseFilter);
                

                EntityCollection caseResults = svc.RetrieveMultiple(caseQuery);
                tracer.Trace("Count of Caserecords are" + caseResults.Entities.Count);
                if (caseResults.Entities.Count>0)
                {
                    return true;
                }
                else
                { 
                    return false; 
                }
            }
            

        }



        public string APIRetrieveRecords(string searchQuery,string searchUser)
        {

            // tracer.Trace("Plugin execution started for portal person search: " + target.Id);
            // tracer.Trace("Person Search ID: " + target.Hs_ScanPortalSearchId.ToString());

            string fetchXML = @"<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>
          <entity name='contact'>
            <attribute name='firstname' />
            <attribute name='middlename' />
            <attribute name='lastname' />
            <attribute name='calculated_age' />
            <attribute name='contactid' />
            <attribute name='hs_personid' />
            <attribute name='hs_sex' />      
            <order attribute='fullname' descending='false' />
            <filter type='and'>
              <condition attribute='firstname' operator='eq' value='" + searchQuery + @"' />
             
            </filter>
          </entity>
         </fetch>";



            EntityCollection people = svc.RetrieveMultiple(new FetchExpression(fetchXML));
            string jsonResponse = ConsolidateSearchResults(people);
            return jsonResponse;


        }

    }
}