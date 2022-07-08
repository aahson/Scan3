import { Unify as UnifyCommon } from "./Common/FilterMeetingSessionByTeam";

export namespace Unify.SCAN {
    export class AgendaItem {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // See Bug 25541: SCAN - Meeting session dropdown doesn't filter by SCAN team
            UnifyCommon.SCAN.Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_team", "hs_meetingsession");
            AgendaItem.SetChildParentFieldsVisibilityandRequirementLevel(executionContext);
            //On change events
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            hs_childparenttobeinformedofscanreferralcode.addOnChange((e) => AgendaItem.SetChildParentFieldsVisibilityandRequirementLevel(e));
            hs_childparenttobeinformedofscanreferralcode.addOnChange((e) => AgendaItem.ClearChildParentFields(e));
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

        /**
         * Set field's visibility and requirement level based on the hs_childparenttobeinformedofscanreferralcode selected value
         * This function will be run on ONlOad and OnChange of hs_childparenttobeinformedofscanreferralcode
         * @param executionContext
         */
        public static SetChildParentFieldsVisibilityandRequirementLevel(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            let hs_whowillbeinformedandbywhom: Xrm.Controls.StringControl = formContext.getControl("hs_whowillbeinformedandbywhom");
            let hs_whyisthedecisiontonotinformthechildparent: Xrm.Controls.StringControl = formContext.getControl("hs_whyisthedecisiontonotinformthechildparent");

            if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170000) { //Yes

                hs_whowillbeinformedandbywhom.setVisible(true);
                hs_whowillbeinformedandbywhom.getAttribute().setRequiredLevel("required");

                hs_whyisthedecisiontonotinformthechildparent.setVisible(false);
                hs_whyisthedecisiontonotinformthechildparent.getAttribute().setRequiredLevel("none");

            } else if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170001) { //No

                hs_whyisthedecisiontonotinformthechildparent.setVisible(true);
                hs_whyisthedecisiontonotinformthechildparent.getAttribute().setRequiredLevel("required");

                hs_whowillbeinformedandbywhom.setVisible(false);
                hs_whowillbeinformedandbywhom.getAttribute().setRequiredLevel("none");

            } else {

                hs_whowillbeinformedandbywhom.setVisible(false);
                hs_whowillbeinformedandbywhom.getAttribute().setRequiredLevel("none");

                hs_whyisthedecisiontonotinformthechildparent.setVisible(false);
                hs_whyisthedecisiontonotinformthechildparent.getAttribute().setRequiredLevel("none");
            }

        }

        /**
         * Clear fields based on the hs_childparenttobeinformedofscanreferralcode selected value
         * @param executionContext
         */
        public static ClearChildParentFields(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = executionContext.getEventSource();
            let hs_whowillbeinformedandbywhom: Xrm.Attributes.StringAttribute = formContext.getAttribute("hs_whowillbeinformedandbywhom");
            let hs_whyisthedecisiontonotinformthechildparent: Xrm.Attributes.StringAttribute = formContext.getAttribute("hs_whyisthedecisiontonotinformthechildparent");

            if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170000) { //Yes
                hs_whyisthedecisiontonotinformthechildparent.setValue(null);

            } else if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170001) { //No
                hs_whowillbeinformedandbywhom.setValue(null);
            } else {
                hs_whyisthedecisiontonotinformthechildparent.setValue(null);
                hs_whowillbeinformedandbywhom.setValue(null);
            }

        }
    }
}