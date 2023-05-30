using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using System.Text.Json;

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

            // tracer.Trace("Plugin execution started for portal person search: " + target.Id);
            // tracer.Trace("Person Search ID: " + target.Hs_ScanPortalSearchId.ToString());

            string jsonString = target.Hs_SeArcHsQuery;
            


            JsonNode searchQuery = JsonNode.Parse(jsonString);

            string firstname = (string)searchQuery["firstname"];
            string middlename = (string)searchQuery["middlename"];
            string familyname = (string)searchQuery["familyname"];
            string datetimepicker1 = (string)searchQuery["datetimepicker1"];
            string govspi = (string)searchQuery["govspi"];
            string agencyrefnumber = (string)searchQuery["agencyrefnumber"];
            string streetaddress = (string)searchQuery["streetaddress"];
            string suburbtown = (string)searchQuery["suburbtown"];
            string postcode = (string)searchQuery["postcode"];//
            string age = (string)searchQuery["age"];
            string sex = (string)searchQuery["sex"];
            string otherrefnumber = (string)searchQuery["otherrefnumber"];
            




            string fetchXML = @"<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>
          <entity name='contact'>
            <attribute name='fullname' />
        
            <attribute name='contactid' />
            <attribute name='hs_sexreference' />
            <attribute name='hs_personid' />
            <attribute name='middlename' />
            <attribute name='lastname' />
            <attribute name='firstname' />
            <attribute name='hs_dob' />
            <order attribute='fullname' descending='false' />
            <filter type='and'>
              <condition attribute='firstname' operator='eq' value='"+target.Hs_SeArcHsQuery+@"' />
             
            </filter>
          </entity>
         </fetch>";



            EntityCollection people = svc.RetrieveMultiple(new FetchExpression(fetchXML));
            target.Hs_SearchResults = ConsolidateSearchResults(people);
            //target.Hs_SearchResults = firstnametest;
        }

        public string ConsolidateSearchResults(EntityCollection people)
        {
            string jsonResponse = "";
            int i = 0;
            if (people.Entities.Count > 0)
            {
                //  while (i<people.Entities.Count)
                // {
                EarlyBoundClasses.Contact person = (EarlyBoundClasses.Contact)people.Entities[i];
                jsonResponse = person.FirstName + ", " + person.MiddleName + ", " +
                                            person.LastName + ", " + person.hs_DOB + ", " +
                                            person.hs_SexReference + ", " + person.hs_PersonID;
                //     i++;
                // }

            }
            else
            {
                jsonResponse = "no results found";
            }

            return jsonResponse;
        }

        public string APIRetrieveRecords(string searchQuery,string searchUser)
        {

            // tracer.Trace("Plugin execution started for portal person search: " + target.Id);
            // tracer.Trace("Person Search ID: " + target.Hs_ScanPortalSearchId.ToString());

            string fetchXML = @"<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>
          <entity name='contact'>
            <attribute name='fullname' />
        
            <attribute name='contactid' />
            <attribute name='hs_sexreference' />
            <attribute name='hs_personid' />
            <attribute name='middlename' />
            <attribute name='lastname' />
            <attribute name='firstname' />
            <attribute name='hs_dob' />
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