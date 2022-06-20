using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Xrm.Sdk;
using CSYW.Unify.SCAN.EarlyBoundClasses;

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

        public void AddAttendees(CSYW.Unify.SCAN.EarlyBoundClasses.hs_agendaitem target)
        {
            
        }
    }
}
