namespace Unify.SCAN.Outcome {
    export class QuickCreate {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();


            /**
            * See User Story 26234: SCAN - Outcome should have a warning
            * @param e
            */
            alert("Before creating this outcome, please ensure that you have created all"+
               " new recommendations arising from this discussion.");

            /**
             * See Bug 31728: SCAN - Outcome has extra field 'Outcome Summary'
             * @param e
             */
            let hs_outcomename: Xrm.Controls.LookupControl = formContext.getControl("hs_name");
            hs_outcomename.setVisible(false);

            // See Bug 43745: SCAN - Meeting session dropdown doesn't filter by SCAN team
            Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_scanteam", "hs_reviewmeeting");
        }
    }
}