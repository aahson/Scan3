namespace Unify.SCAN {
    export class AgendaItem {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_team: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_team");
            let hs_meetingsession: Xrm.Controls.LookupControl = formContext.getControl("hs_meetingsession");

            hs_meetingsession.addPreSearch((e) => AgendaItem.FilterMeetingSessionsBySelectedTeam(e));
            hs_team.addOnChange((e) => this.FilterMeetingSessionsBySelectedTeam(e));
       }

        /**
         * See Bug 25541: SCAN - Meeting session dropdown doesn't filter by SCAN team
         * @param e 
         */
        private static FilterMeetingSessionsBySelectedTeam(e) {
            let formContext: Xrm.FormContext = e.getFormContext();
            let hs_team: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_team");
            let hs_meetingsession: Xrm.Controls.LookupControl = formContext.getControl("hs_meetingsession");
            hs_meetingsession.removePreSearch(AgendaItem.FilterMeetingSessionsBySelectedTeam);


            if (hs_team.getValue() && hs_team.getValue().length != 0) {

                let teamid = hs_team.getValue()[0].id.replace("{", "").replace("}","");
                
                let filter = `<filter type="and">
                        <condition attribute="hs_team" operator="eq" value="${teamid}" />
                     </filter>`;

                hs_meetingsession.addCustomFilter(filter);
            }
        }
        /**
         * 
         * @param formContext
         */
        public static OnRecordSelectAttendance(executionContext) {

            let formContext: Xrm.FormContext = executionContext.getFormContext();
            var currentEntity = formContext.data.entity;

            //let hs_statusdetail = currentEntity.attributes.get(a => a.getName() == "hs_statusdetail");
            //put logic in here
            
        }
    }
}