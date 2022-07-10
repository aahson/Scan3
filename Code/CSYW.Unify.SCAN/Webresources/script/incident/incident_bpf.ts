
export namespace Unify.SCAN.Incident {

    export class BPF {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext(); 

            // Initialise fields as required
            BPF.SetFieldsRequiredOrNotRequired(true, formContext); 
            
            /** 
             * See Bug 43398 - SCAN - Cancelling referral shows unnecessary mandatory field errors
             */
            formContext.data.process.addOnStageSelected(BPF.StageSelectedEvent);
            formContext.data.process.addOnPreStageChange(BPF.PreStageChangeEvent);
        }

        /**
         * When a new SCAN Referral (Incident) is saved, the BPF step 'New Referral' has an option 
         * 'Cancel Referral'. When this is set to 'Yes' we should make the 'hs_approvingcorememberrepresentative' 
         * and the 'hs_submitforapproval' fields not required. When it is 'No', these fields should be required.
         * This method will create an 'on change' event handler to listen to changes to the hs_cancelreferral field.
         * Method 'HandleCancelReferralFieldChange' will be invoked on change.
         * @param executionContext 
         */
        private static StageSelectedEvent(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            let selectedStage = executionContext.getEventArgs().getStage();
            let selectedStageName = !!selectedStage ? selectedStage.getName() : '';
            if (!selectedStageName || selectedStageName.indexOf('New Referral') < 0) {
                return;
            }

            // Add on change events
            let hs_cancelreferral: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_cancelreferral");
            hs_cancelreferral.addOnChange((e) => BPF.HandleCancelReferralFieldChange(executionContext));
        }

        /**
         * When a new SCAN Referral (Incident) is saved, the BPF step 'New Referral' has an option 
         * 'Cancel Referral'. When this is set to 'Yes' we should make the 'hs_approvingcorememberrepresentative' 
         * and the 'hs_submitforapproval' fields not required. When it is 'No', these fields should be required.
         * @param e
         */
        private static HandleCancelReferralFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();
            //let hs_cancelreferral: Xrm.Attributes.LookupAttribute = e.getEventSource();
            let hs_cancelreferral: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_cancelreferral");
            if (!hs_cancelreferral || !hs_cancelreferral.getAttribute()) {
                return;
            }

            // If the option to 'Cancel the Referral' is 'Yes', hide the 'Next Stage >' button as pressing this now will result in error
            let cancelReferralValue = hs_cancelreferral.getAttribute().getValue();

            // When 'cancelReferralValue' is true, set fields as not required. When false, set as required
            BPF.SetFieldsRequiredOrNotRequired(!cancelReferralValue, formContext);
        }

        private static SetFieldsRequiredOrNotRequired(setAsRequired: boolean, formContext: Xrm.FormContext) {
            let hs_approvingcorememberrepresentative: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_approvingcorememberrepresentative");
            let hs_submitforapproval: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_submitforapproval");

            if (!!setAsRequired) {
                // The Case is not being cancelled. Ensure the 'Approving User' field is required
                hs_approvingcorememberrepresentative.getAttribute().setRequiredLevel('required');

                // The Case is not being cancelled. Ensure the 'Submit for Approval' field is required
                hs_submitforapproval.getAttribute().setRequiredLevel('required');
            }
            else {
                // The Case is being cancelled. Ensure the 'Approving User' field is not required
                hs_approvingcorememberrepresentative.getAttribute().setRequiredLevel('none');

                // The Case is being cancelled. Ensure the 'Submit for Approval' field is not required
                hs_submitforapproval.getAttribute().setRequiredLevel('none');
            }
        }

        /**
         * When a person selects the 'Next Stage >' button off the 'New Referral' stage, we need 
         * to prevent the stage change when the field 'hs_cancelreferral' is yes. That is, the 
         * person has selected to cancel the referral, and then clicked next. As we have removed the 
         * other fields from being 'required', the stage would navigate and then the below error 
         * would be thrown as the process is already marked as inactive;
         *      'Invalid stage transition. Stage transition is not allowed on inactive processes.'
         * @param executionContext
         */
        private static PreStageChangeEvent(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // Check this is the 'New Referral' stage
            let selectedStage = executionContext.getEventArgs().getStage();
            let selectedStageName = !!selectedStage ? selectedStage.getName() : '';

            // The 'Cancel Referral' option is on the 'New Referral' stage. The stage name
            // at this stage of the lifecycle will have been moved to 'Approve'. Only
            // prevent stage change if this is now set to 'Approve'
            if (!selectedStageName || selectedStageName.indexOf('Approve') < 0) {
                return;
            }

            // Check the person has selected to cancel the referral
            let hs_cancelreferral: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_cancelreferral");
            let cancelReferralValue = hs_cancelreferral.getValue();

            if (!!cancelReferralValue) {
                // The referral is cancelled. Prevent stage change.
                executionContext.getEventArgs().preventDefault();
            }
        }
    }
}
    
