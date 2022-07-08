namespace Unify.SCAN {
    export class AgendaItem {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // See Bug 25541: SCAN - Meeting session dropdown doesn't filter by SCAN team
            Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_team", "hs_meetingsession");
            AgendaItem.HandleChildParentInformedFieldChange(executionContext);
            //On change events
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            hs_childparenttobeinformedofscanreferralcode.addOnChange((e) => AgendaItem.HandleChildParentInformedFieldChange(e));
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

        public static HandleChildParentInformedFieldChange(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            let hs_whowillbeinformedandbywhom: Xrm.Controls.StringControl = formContext.getControl("hs_whowillbeinformedandbywhom");
            let hs_whyisthedecisiontonotinformthechildparent: Xrm.Controls.StringControl = formContext.getControl("hs_whyisthedecisiontonotinformthechildparent");
            let isOnchageEvent: boolean = executionContext.getEventSource() == null ? false : true;

            if (hs_childparenttobeinformedofscanreferralcode.getValue() === 717710000) {

                hs_whowillbeinformedandbywhom.setVisible(true);
                hs_whowillbeinformedandbywhom.getAttribute().setRequiredLevel("required");

                hs_whyisthedecisiontonotinformthechildparent.setVisible(false);
                hs_whyisthedecisiontonotinformthechildparent.getAttribute().setRequiredLevel("none");
                if (isOnchageEvent)
                    hs_whyisthedecisiontonotinformthechildparent.getAttribute().setValue(null);

            } else if (hs_childparenttobeinformedofscanreferralcode.getValue() === 717710001) {

                hs_whyisthedecisiontonotinformthechildparent.setVisible(true);
                hs_whyisthedecisiontonotinformthechildparent.getAttribute().setRequiredLevel("required");

                hs_whowillbeinformedandbywhom.setVisible(false);
                hs_whowillbeinformedandbywhom.getAttribute().setRequiredLevel("none");
                
                if (isOnchageEvent)
                    hs_whowillbeinformedandbywhom.getAttribute().setValue(null);

            } else {

                hs_whowillbeinformedandbywhom.setVisible(false);
                hs_whowillbeinformedandbywhom.getAttribute().setRequiredLevel("none");

                hs_whyisthedecisiontonotinformthechildparent.setVisible(false);
                hs_whyisthedecisiontonotinformthechildparent.getAttribute().setRequiredLevel("none");
                if (isOnchageEvent) {
                    hs_whyisthedecisiontonotinformthechildparent.getAttribute().setValue(null);
                    hs_whowillbeinformedandbywhom.getAttribute().setValue(null);
                }

            }
           
        }
    }
}