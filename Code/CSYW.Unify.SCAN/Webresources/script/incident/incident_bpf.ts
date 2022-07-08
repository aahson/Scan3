namespace Unify.SCAN.Incident {
    export class BPF {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            
            /**
             * See Bug 43398 - SCAN - Cancelling referral shows unnecessary mandatory field errors
             */
            formContext.data.process.addOnStageSelected(BPF.StageSelectedEvent);
        }

        /**
         * When a new SCAN Referral (Incident) is saved, the BPF step 'New Referral' has an option 
         * 'Cancel Referral'. When this is set to 'Yes' we should hide the 'Next Stage' button.
         * When the referral is to be cancelled the officer should 'Save'. This will automatically 
         * then close the referral and prevent further editing.
         * If we leave the 'Next Stage >' as visible and it is clicked, a stage transition error 
         * will be thrown: 'Invalid stage transition. Stage transition is not allowed on inactive 
         * processes.'
         * @param executionContext
         */
        private static StageSelectedEvent(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            let selectedStage = executionContext.getEventArgs().getStage();
            let selectedStageName = !!selectedStage ? selectedStage.getName() : '';
            if (!selectedStageName || selectedStageName.indexOf('New Referral') < 0) {
                // We have progressed beyond this stage. Remove the listener
                // formContext.data.process.removeOnStageSelected(BPF.StageSelectedEvent);

                return;
            }

            // Add on change events
            let hs_cancelreferral: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_cancelreferral");
            hs_cancelreferral.addOnChange((e) => BPF.HandleCancelReferralFieldChange(e));
        }

        /**
         * On change of condition type set visibilty, requirement level and value of Other Details field
         * @param e
         */
        private static HandleCancelReferralFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();
            //let hs_cancelreferral: Xrm.Attributes.LookupAttribute = e.getEventSource();
            let hs_cancelreferral: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_cancelreferral");
            if (!hs_cancelreferral || !hs_cancelreferral.getAttribute()) {
                return;
            }

            let hs_approvingcorememberrepresentative: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_approvingcorememberrepresentative");
            let hs_submitforapproval: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_submitforapproval");
            //let bpfFooterContainer: Xrm.Controls.LookupControl = formContext.getControl("MscrmControls.Containers.ProcessStageControl-nextButtonContainer");

            // If the option to 'Cancel the Referral' is 'Yes', hide the 'Next Stage >' button as pressing this now will result in error
            let cancelReferralValue = hs_cancelreferral.getAttribute().getValue();
            if (!!cancelReferralValue) {
                // The Case is being cancelled. Ensure the 'Approving User' field is not required
                hs_approvingcorememberrepresentative.getAttribute().setRequiredLevel('none');

                // The Case is being cancelled. Ensure the 'Submit for Approval' field is not required
                hs_submitforapproval.getAttribute().setRequiredLevel('none');

                // Hide the 'Next Stage >' button
                //console.log('Setting BPF footer to not visible');
                e.getEventArgs().preventDefault();

            } else {
                // The option to 'Cancel the Referral' is 'No', show the 'Next Stage >' button

                // The Case is not being cancelled. Ensure the 'Approving User' field is required
                hs_approvingcorememberrepresentative.getAttribute().setRequiredLevel('required');

                // The Case is not being cancelled. Ensure the 'Submit for Approval' field is required
                hs_submitforapproval.getAttribute().setRequiredLevel('required');

                // If the option to Cancel the Referral is 'No' then ensure the 'Next Stage >' button is shown
                //bpfFooterContainer.setVisible(false);
            }
        }
    }
}