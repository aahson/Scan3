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

            /*
            * See User Story 45593: SCAN - Show notification for Case Type Case Planning Discussion
            */

            var agendaItem = formContext.getAttribute("hs_agendaitem").getValue(); 
            if (agendaItem != null) {
                var agendaItemGuid = agendaItem[0].id;
                //  alert(agendaItemGuid);
                const PLANNINGDISCUSSION = 717710008;
                Xrm.WebApi.online.retrieveRecord("hs_agendaitem", agendaItemGuid, "?$select=hs_agendatype").then(
                    function success(result) {
                        console.log(result);
                        // Columns

                        var hs_agendatype = result["hs_agendatype"]; // Choice

                        if (hs_agendatype == PLANNINGDISCUSSION) {
                            var notification = "A SCAN team meeting, with a full quorum, must be convened no longer than 2" +
                                " business days after the Case Planning Discussion to review the discussion and form SCAN " +
                                "team recommendations"
                            formContext.ui.setFormNotification(notification, "ERROR", "2");
                            /*
                             * See User STory 63831. Show only CPD options for Agenda Items that have type Planning Discussion
                             */
                            SCAN.Common.FilterOutcomeTypeByAgendaType.Initialise(formContext, "hs_outcometype");
                        }
                    },
                    function (error) {
                        console.log(error.message);
                    }
                );
            }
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