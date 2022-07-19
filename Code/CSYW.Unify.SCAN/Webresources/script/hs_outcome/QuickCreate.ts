namespace Unify.SCAN.Outcome {
    export class QuickCreate {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();


            /**
            * See User Story 26234: SCAN - Outcome should have a warning
            * @param e
            */
           
            var alertStrings = {
                confirmButtonLabel: "Ok",
                text: "Before creating this outcome, please ensure you have created and " +
                    "updated the status of all recommendations resulting from this discussion.",
                title: "Warning"
            };
            var alertOptions = { height: 120, width: 260 };
            Xrm.Navigation.openAlertDialog(alertStrings, alertOptions).then(
                function (success) {
                    console.log("Warning presented to user.");
                },
                function (error) {
                    console.log(error.message);
                }
            );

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