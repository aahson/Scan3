using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using Microsoft.Xrm.Sdk.Query;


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

        public void RetrievePersonRecords(EarlyBoundClasses.Hs_ScanPortalSearch target)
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
              <condition attribute='firstname' operator='eq' value='"+target.Hs_SeArcHsQuery+@"' />
             
            </filter>
          </entity>
         </fetch>";



            EntityCollection people = svc.RetrieveMultiple(new FetchExpression(fetchXML));
            int i = 0;
            if(people.Entities.Count>0)
            {
              //  while (i<people.Entities.Count)
               // {
                    EarlyBoundClasses.Contact person = (EarlyBoundClasses.Contact)people.Entities[i];
                    target.Hs_SearchResults = person.FirstName+", "+ person.MiddleName+", "+ 
                                                person.LastName + ", " +  person.hs_DOB + ", " +
                                                person.hs_SexReference + ", " + person.hs_PersonID;
               //     i++;
               // }

            }
            else
            {
                target.Hs_SearchResults = "no results found";
            }


           

        }

    }
}