using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Diagnostics.Eventing.Reader;
using System.Security.Cryptography.X509Certificates;
using System.Text.Json.Nodes;


namespace CSYW.Unify.SCAN.Plugins.Tables.hs_scanportalsearch

{
    public class PersonSearchBusinessLogic
    {
        private IOrganizationService svc;
        private ITracingService tracer;
        private string agencyReferenceNumber;
        private int count;
        private int page;

        public PersonSearchBusinessLogic(IOrganizationService svc, ITracingService tracer)
        {
            this.svc = svc;
            this.tracer = tracer;
            this.agencyReferenceNumber = "";
            this.count = 10;

        }

        public string FormulatePersonFetchXMLQuery(JsonNode searchQuery)
        {
            string personFieldsConditions = "";
            string personIdentiferCondition = "";
            string addressConditions = "";
            foreach (var n in searchQuery.AsObject())
            {
                if (n.Value.ToString() != "")
                {
                    if (n.Key == "firstname" || n.Key == "middlename" || n.Key == "lastname")
                    {
                        personFieldsConditions = personFieldsConditions + "<condition attribute = '" + n.Key + "' operator=" +
                           " 'like' value = '%" + n.Value.ToString() + "%' /> ";

                    }
                    else if (n.Key == "hs_qldgovspi")
                    {
                        personIdentiferCondition = " <link-entity name=\"hs_personidentifiers\" " +
                            "from=\"hs_person\" to=\"contactid\" link-type=\"inner\" alias=\"ab\">\r\n      " +
                            "<filter type=\"and\">\r\n        " +
                            "   <condition attribute=\"hs_qldgovspi\" operator=\"eq\" value=\"" + n.Value.ToString() + "\" />\r\n      " +
                            "</filter>\r\n    </link-entity>";

                    }
                    else if (n.Key == "hs_agencyreferencenumber")
                    {
                        this.agencyReferenceNumber = n.Value.ToString();
                    }
                    else if (n.Key == "hs_pagenumber")
                    {
                        this.page = Int32.Parse(n.Value.ToString());
                    }
                    else if (n.Key == "hs_fulladdress")
                    {
                        addressConditions = addressConditions + "<condition attribute = '" + n.Key + "' operator=" +
                           " 'like' value = '%" + n.Value.ToString() + "%' /> ";


                    }
                    else if (n.Key == "hs_suburbs" || n.Key == "hs_postcode")
                    {
                        addressConditions = addressConditions + "<condition attribute = '" + n.Key + "' operator=" +
                           " 'eq' value = '" + n.Value.ToString() + "' /> ";


                    }
                    else if (n.Key == "hs_estimatedageyrs")
                    {
                        int estimatedAge = Int32.Parse(n.Value.ToString());
                        int maxAge = estimatedAge + 3;
                        int minAge = estimatedAge - 3;
                        personFieldsConditions = personFieldsConditions +
                        "<condition attribute = '" + n.Key + "' operator='lt' value = '" + maxAge.ToString() + "' /> " +
                        "<condition attribute = '" + n.Key + "' operator='gt' value = '" + minAge.ToString() + "' /> ";


                    }
                    else
                    {
                        personFieldsConditions = personFieldsConditions + "<condition attribute = '" + n.Key + "' operator=" +
                             " 'eq' value = '" + n.Value.ToString() + "' /> ";

                    }
                }
            }
            if (personFieldsConditions != "")
            {
                personFieldsConditions = "<filter type = 'and' > " + personFieldsConditions + " </filter> ";
            }
            if (addressConditions != "")
            {
                addressConditions = "<link-entity name=\"hs_linkedaddress\" alias=\"aa\" " +
                    "link-type=\"inner\" to=\"contactid\" from=\"hs_person\" ><filter type=\"and\" >" +
                    "  <condition attribute=\"hs_primary\" value=\"1\" operator=\"eq\" />" +
                       "<condition attribute=\"hs_isvalid\" operator=\"eq\" value = \"1\" />" +

                    addressConditions + " </filter></link-entity>";

            }
            //page='"+this.page+ "' count='"+this.count+"'
            string fetchXML = @"<fetch  version='1.0' output-format='xml-platform' mapping='logical' distinct='true'>" +
                                "<entity name='contact'>" +
                                "<attribute name='firstname' />" +
                                "<attribute name='middlename' />" +
                                "<attribute name='lastname' />" +
                                "<attribute name='hs_birthdate' />" +
                                "<attribute name='contactid' />" +
                                "<attribute name='hs_personid' />" +
                                "<attribute name='hs_sexref' /> " +
                                "<order attribute='firstname' />"
                                 + personFieldsConditions + personIdentiferCondition + addressConditions + "</entity></fetch>";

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
                string personFetchXML = FormulatePersonFetchXMLQuery(searchQuery);
                EntityCollection people = svc.RetrieveMultiple(new FetchExpression(personFetchXML));
                target.Hs_SearchResults = ConsolidateSearchResults(people);

            }


        }

        public string ConsolidateSearchResults(EntityCollection people)
        {
            string jsonResponse = "";
            tracer.Trace("Page number is " + this.page);
            int i = 0;// - 1 for previous page

            int countFound = 0;
            int pageCount = 0;
            int resultCount = people.Entities.Count;

            jsonResponse = "[";
            if (resultCount > 0)
            {
                while (i < resultCount)
                {
                    EarlyBoundClasses.Contact person = (EarlyBoundClasses.Contact)people.Entities[i];
                    if (ExistsAsSubChildOrInvolvedPerson(person.ContactId.ToString()))
                    {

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

                        countFound++;

                        if (countFound >= this.page * this.count)
                        {
                            if (pageCount != 0)
                            {
                                jsonResponse += ",";
                            }
                            tracer.Trace("COUNTFOUND=" + countFound + ". PAGE count is " + pageCount);
                            jsonResponse += "{";
                            jsonResponse += "\"firstname\":" + "\"" + person.FirstName + "\"," +
                                            "\"middlename\":" + "\"" + person.MiddleName + "\"," +
                                            "\"lastname\":" + "\"" + person.LastName + "\"," +
                                            "\"hs_birthdate\":" + "\"" + person.hs_Birthdate + "\"," +
                                            "\"hs_sexref\":" + "\"" + gender + "\"," +
                                            "\"contactid\":" + "\"" + person.ContactId + "\"," +
                                            "\"hs_personid\":" + "\"" + person.hs_PersonID + "\"";
                            jsonResponse += "}";
                            pageCount++;
                            if (pageCount == this.count)
                            {
                                break;
                            }
                        }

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

        public int NumberofTimesAsAnInvolvedPerson(string contactId)
        {
            if (this.agencyReferenceNumber != "")
            {
                return 0;
            }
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

            //     tracer.Trace("After adding Involved Person conditions for:" + contactId);

            QueryExpression involvedPersonQuery = new QueryExpression("hs_involvedperson");
            involvedPersonQuery.ColumnSet.AddColumns("hs_involvedpersonid");
            involvedPersonQuery.Criteria.AddFilter(involvedPersonFilter);

            EntityCollection involvedPersonResults = svc.RetrieveMultiple(involvedPersonQuery);
            //     tracer.Trace("Count of IP records" + involvedPersonResults.Entities.Count);

            return involvedPersonResults.Entities.Count;

        }

        public int NumberOfTimesAsASubjectChild(string contactId)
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


            //Agency Reference is in search criteria
            ConditionExpression caseCondition5;
            if (this.agencyReferenceNumber != "")
            {
                caseCondition5 = new ConditionExpression();
                caseCondition5.AttributeName = "hs_agencyreferencenumber";
                caseCondition5.Operator = ConditionOperator.Equal;
                caseCondition5.Values.Add(this.agencyReferenceNumber);
                caseFilter.Conditions.Add(caseCondition5);

            }


            caseFilter.Conditions.Add(caseCondition1);
            caseFilter.Conditions.Add(caseCondition2);
            caseFilter.Conditions.Add(caseCondition3);
            caseFilter.Conditions.Add(caseCondition4);

            //      tracer.Trace("After adding SC conditions for Contact ID: " + contactId);

            QueryExpression caseQuery = new QueryExpression("incident");
            caseQuery.ColumnSet.AddColumns("contactid");
            caseQuery.Criteria.AddFilter(caseFilter);

            EntityCollection caseResults = svc.RetrieveMultiple(caseQuery);
            //     tracer.Trace("Count of SC records:" + caseResults.Entities.Count);

            return caseResults.Entities.Count;
        }

        public bool ExistsAsSubChildOrInvolvedPerson(string contactId)
        {
            //If this person has been an Involved person, include in result set
            if (NumberofTimesAsAnInvolvedPerson(contactId) > 0)
            {
                return true;
            }
            else
            {
                //If this person has been a Subject Child, include in result set
                if (NumberOfTimesAsASubjectChild(contactId) > 0)
                {
                    return true;
                }
                else //Neither an Involved Person or a Subject Child, exclude from result set
                {
                    return false;
                }
            }


        }




    }
}