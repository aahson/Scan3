namespace Unify.SCAN.Incident {

    export class BPF {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // Initialise fields as required
            BPF.SetFieldsRequiredOrNotRequired(true, formContext);
            BPF.SetReferralRejectionReasonVisibility(executionContext);
            BPF.SetDefaultView(formContext);

            /** 
             * See Bug 43398 - SCAN - Cancelling referral shows unnecessary mandatory field errors
             */
            formContext.data.process.addOnStageSelected(BPF.StageSelectedEvent);
            formContext.data.process.addOnPreStageChange(BPF.PreStageChangeEvent);
            //Field on change events of BPF
            let header_process_hs_caseacceptance: Xrm.Controls.OptionSetControl = formContext.getControl('header_process_hs_caseacceptance');
            if (header_process_hs_caseacceptance !== null && header_process_hs_caseacceptance !== undefined) {
                header_process_hs_caseacceptance.getAttribute().addOnChange(BPF.SetReferralRejectionReasonVisibility);
                header_process_hs_caseacceptance.getAttribute().addOnChange(BPF.ClearReferralRejectionReason);
            }
        }

        /**
         * Set visibility and requirement level on 'Referral Rejection Reason' field. Only display if Case is rejected.
         * @param executionContext the injected execution context
         */
        private static SetReferralRejectionReasonVisibility(executionContext: Xrm.Events.EventContext): void {
            const formContext = executionContext.getFormContext();
            const REJECTED = 717710001;
            let hs_caseacceptance: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute('hs_caseacceptance');
            let header_process_hs_caseacceptancedetails: Xrm.Controls.StringControl = formContext.getControl('header_process_hs_caseacceptancedetails');
            if (header_process_hs_caseacceptancedetails !== null && header_process_hs_caseacceptancedetails !== undefined) {
                if (hs_caseacceptance.getValue() === REJECTED) {
                    header_process_hs_caseacceptancedetails.setVisible(true);
                    header_process_hs_caseacceptancedetails.getAttribute().setRequiredLevel('required');
                } else {
                    header_process_hs_caseacceptancedetails.getAttribute().setRequiredLevel('none');
                    header_process_hs_caseacceptancedetails.setVisible(false);
                }
            }
        }

        /**
         * This function will trigger on change of hs_caseacceptance field on BPF
         * Clear 'Referral Rejection Reason' field,if Case is not rejected.
         * @param executionContext the injected execution context
         */
        private static ClearReferralRejectionReason(executionContext: Xrm.Events.EventContext): void {
            const formContext = executionContext.getFormContext();
            const REJECTED = 717710001;
            let hs_caseacceptance: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute('hs_caseacceptance');
            let header_process_hs_caseacceptancedetails: Xrm.Controls.StringControl = formContext.getControl('header_process_hs_caseacceptancedetails');
            if (hs_caseacceptance.getValue() !== REJECTED) {
                header_process_hs_caseacceptancedetails.getAttribute().setValue(null);
            }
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

            let hs_submitforapproval: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_submitforapproval");
            hs_submitforapproval.addOnChange((e) => BPF.HandleSubmitForApprovalFieldChange(executionContext));
        }

        /**
         * When a new SCAN Referral (Incident) is saved, the BPF step 'New Referral' has an option 
         * 'Cancel Referral'. When this is set to 'Yes' we should make the 'hs_approvingcorememberrepresentative' 
         * and the 'hs_submitforapproval' fields not required. When it is 'No', these fields should be required.
         * @param e
         */
        private static HandleCancelReferralFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();
            // let hs_cancelreferral: Xrm.Attributes.LookupAttribute = e.getEventSource();
            let hs_cancelreferral: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_cancelreferral");
            if (!hs_cancelreferral || !hs_cancelreferral.getAttribute()) {
                return;
            }

            // If the option to 'Cancel the Referral' is 'Yes', hide the 'Next Stage >' button as pressing this now will result in error
            let cancelReferralValue = hs_cancelreferral.getAttribute().getValue();

            // When 'cancelReferralValue' is true, set fields as not required. When false, set as required
            BPF.SetFieldsRequiredOrNotRequired(!cancelReferralValue, formContext);
        }

        /**
         * When the 'Submit for Approval' fiel in the BPF step 'New Referral' is set to 'Yes', the field 
         * 'hs_approvingcorememberrepresentative' (DCSYW Approver) should be set to required. When it is 'No', the field 
         * 'hs_approvingcorememberrepresentative' (DCSYW Approver) should be set to not required.
         * @param e
         */
        private static HandleSubmitForApprovalFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();

            let hs_submitforapproval: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_submitforapproval");
            if (!hs_submitforapproval || !hs_submitforapproval.getAttribute()) {
                return;
            }

            // If the option to 'Submit For Approval' is 'Yes', set the field 'hs_approvingcorememberrepresentative' as required
            let submitForApprovalValue = hs_submitforapproval.getAttribute().getValue();

            // Get the 'DCSYW Approver' field
            let dcsywApproverField: Xrm.Controls.LookupControl = formContext.getControl("hs_approvingcorememberrepresentative");
            dcsywApproverField.getAttribute().setRequiredLevel(!!submitForApprovalValue ? 'required' : 'none');
        }


        /**
         * Set the default view to be used in the 'Case - SCAN Team Case Form' fom
         * @param formContext the current form context
         */
        private static SetDefaultView(formContext: Xrm.FormContext) {
            const hs_approvingcorememberrepresentative: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_approvingcorememberrepresentative");
            if (hs_approvingcorememberrepresentative !== null && hs_approvingcorememberrepresentative !== undefined) {
                hs_approvingcorememberrepresentative.setDefaultView("23FD1F64-FECA-EB11-BACC-000D3ACC2A47");
            }
        }

        private static SetFieldsRequiredOrNotRequired(setAsRequired: boolean, formContext: Xrm.FormContext) {
            let hs_approvingcorememberrepresentative: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_approvingcorememberrepresentative");
            let hs_submitforapproval: Xrm.Controls.LookupControl = formContext.getControl("header_process_hs_submitforapproval");
            let hs_approvingperson: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_approvingperson");

            if (!!setAsRequired) {
                //Check for Agency Approver field contains data
                if (hs_approvingperson.getValue() === null && hs_approvingcorememberrepresentative!== undefined && hs_approvingcorememberrepresentative !== null) {
                    // The Case is not being cancelled. Ensure the 'Approving User' field is required
                    hs_approvingcorememberrepresentative.getAttribute().setRequiredLevel('required');
                }

                // The Case is not being cancelled. Ensure the 'Submit for Approval' field is required
                if (hs_submitforapproval !== undefined && hs_submitforapproval !== null) {
                    hs_submitforapproval.getAttribute().setRequiredLevel('required');
                }
                
            } else {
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