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
using static System.Net.Mime.MediaTypeNames;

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

            /*
             [firstname, khkj][middlename, kjh][lastname, kjh][hs_dob, kjh]
            [govspi, kjh][agencyrefnumber, kjh][address1_line1, kjh]
            [address1_city, kjh][address1_postalcode, kjh][hs_calculatedage, kjh]
            [hs_sex, ][hs_otherreferencenumbers, ]
             */
            string parameters = "";
           
            foreach (var n in searchQuery.AsObject())
            {
                if (n.Value.ToString()!="")
                {
                    parameters = parameters +  "<condition attribute = '"+n.Key+"' operator=" +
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
            <filter type='and'>" + parameters + "</filter></entity></fetch>";
            /*       <condition attribute='firstname' operator='eq' value='" + firstname + "' />" +
                   "<condition attribute='middlename' operator='eq' value='" + middlename + "' />" +
                   "<condition attribute='lastname' operator='eq' value='" + lastname + "' />" +
                   "<condition attribute='hs_dob' operator='eq' value='" + hs_dob + "' />" +
                   "<condition attribute='govspi' operator='eq' value='" + govspi + "' />" +
                   "<condition attribute='agencyrefnumber' operator='eq' value='" + agencyrefnumber + "' />"+
                   //hs_personid
                   "< condition attribute = 'address1_line1' operator= 'eq' value = '" + address1_line1 + "' /> " +
                   "<condition attribute='address1_city' operator='eq' value='" + address1_city + "' />" +
                   "<condition attribute='address1_postalcode' operator='eq' value='" + address1_postalcode + "' />" +
                   "<condition attribute='hs_calculatedage' operator='eq' value='" + hs_calculatedage + "' />" +
                   "<condition attribute='hs_sex' operator='eq' value='" + hs_sex + "' />" +
                   "<condition attribute='hs_otherreferencenumbers' operator='eq' value='" + hs_otherreferencenumbers + "' />" +
   */





             EntityCollection people = svc.RetrieveMultiple(new FetchExpression(fetchXML));
             target.Hs_SearchResults = ConsolidateSearchResults(people);
           // target.Hs_SearchResults = fetchXML;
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
            jsonResponse = "Total results "+ people.Entities.Count + "----"+jsonResponse;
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