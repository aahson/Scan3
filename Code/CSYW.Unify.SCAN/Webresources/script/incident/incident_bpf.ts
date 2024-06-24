namespace Unify.SCAN.Incident {

    export class BPF {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // Initialise fields as required
            BPF.InitialiseRequiredFieldsForNewReferral(formContext);
            BPF.SetReferralRejectionReasonVisibility(executionContext);
            BPF.SetDefaultView(formContext);

            /** 
             * See Bug 43398 - SCAN - Cancelling referral shows unnecessary mandatory field errors
             */
            formContext.data.process.addOnStageSelected(BPF.StageSelectedEvent);
            formContext.data.process.addOnPreStageChange(BPF.PreStageChangeEvent);
            formContext.data.process.addOnStageChange(BPF.OnStageChangeEvent);
            //Bug 164081 - Locking Approval field for CSO
            formContext.data.process.addOnStageSelected(BPF.LockApprovalFieldsForCSO);
            formContext.data.process.addOnStageChange(BPF.LockApprovalFieldsForCSO);
            //Bug 183152 - Locking Acceptance field for CSO and STL
            formContext.data.process.addOnStageSelected(BPF.LockAcceptanceFieldsForSTL);
            formContext.data.process.addOnStageChange(BPF.LockAcceptanceFieldsForSTL);
            //Field on change events of BPF
            let header_process_hs_caseacceptance: Xrm.Controls.OptionSetControl = formContext.getControl('header_process_hs_caseacceptance');
            if (header_process_hs_caseacceptance !== null && header_process_hs_caseacceptance !== undefined) {
                header_process_hs_caseacceptance.getAttribute().addOnChange(BPF.SetReferralRejectionReasonVisibility);
                header_process_hs_caseacceptance.getAttribute().addOnChange(BPF.ClearReferralRejectionReason);
            }

            BPF.LockApprovalFieldsForCSO(executionContext);
            BPF.LockAcceptanceFieldsForSTL(executionContext);
            BPF.SetBPFFieldsStatus(executionContext);
        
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

        private static InitialiseRequiredFieldsForNewReferral(formContext: Xrm.FormContext) {
            let cancelReferralValue = BPF.GetBooleanFieldValue("header_process_hs_cancelreferral", formContext);
            let submitForApprovalValue = BPF.GetBooleanFieldValue("header_process_hs_submitforapproval", formContext);

            // If Submit for Approval is Yes then make Approving User and Submit for Approval, mandatory
            if (!!submitForApprovalValue) {
                BPF.SetBooleanFieldValue('header_process_hs_approvingcorememberrepresentative', true, formContext);
                BPF.SetBooleanFieldValue('header_process_hs_submitforapproval', true, formContext);
            }
            else if (!!cancelReferralValue) {
                // If Cancel Referral is Yes then set Approving User and Submit for Approval to not required
                BPF.SetBooleanFieldValue('header_process_hs_approvingcorememberrepresentative', false, formContext);
                BPF.SetBooleanFieldValue('header_process_hs_submitforapproval', false, formContext);
            }
            // If neither are 'Yes' (true) then do nothing. All fields will not be required.
            // Listener 'PreStageChangeEvent' will prevent 'Next Stage >' from moving to the next step.
        }

        /**
         * Utility method to get the current boolean value of a field
         * @param fieldName
         * @param formContext
         */
        private static GetBooleanFieldValue(fieldName: string, formContext: Xrm.FormContext) {
            let field: Xrm.Controls.LookupControl = formContext.getControl(fieldName);
            return !!field && !!field.getAttribute() ? field.getAttribute().getValue() : false;
        }

        /**
         * Utility method to set the boolean value of a field
         * @param fieldName
         * @param isRequired
         * @param formContext
         */
        private static SetBooleanFieldValue(fieldName: string, isRequired: boolean, formContext: Xrm.FormContext) {
            let field: Xrm.Controls.LookupControl = formContext.getControl(fieldName);
            if (!!field && !!field.getAttribute()) {
                field.getAttribute().setRequiredLevel(!!isRequired ? 'required' : 'none');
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
         * and the 'hs_submitforapproval' fields not required. When it is 'No' we do not change required status.
         * @param e
         */
        private static HandleCancelReferralFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();

            // When 'cancelReferralValue' is true, set fields as not required. When false, take no action
            let cancelReferralValue = BPF.GetBooleanFieldValue("header_process_hs_cancelreferral", formContext);
            if (!!cancelReferralValue) {
                BPF.SetBooleanFieldValue('header_process_hs_approvingcorememberrepresentative', false, formContext);
                BPF.SetBooleanFieldValue('header_process_hs_submitforapproval', false, formContext);
            }
        }

        /**
         * When the 'Submit for Approval' fiel in the BPF step 'New Referral' is set to 'Yes', the field 
         * 'hs_approvingcorememberrepresentative' (DCSYW Approver) should be set to required. When it is 'No', the field 
         * 'hs_approvingcorememberrepresentative' (DCSYW Approver) should be set to not required.
         * @param e
         */
        private static HandleSubmitForApprovalFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();

            let submitForApproval = BPF.GetBooleanFieldValue("header_process_hs_submitforapproval", formContext);
            BPF.SetBooleanFieldValue('header_process_hs_approvingcorememberrepresentative', !!submitForApproval, formContext);
            BPF.SetBooleanFieldValue('header_process_hs_submitforapproval', !!submitForApproval, formContext);
        }

        /*
         * See 45260 Blocking user from going back to a previous stage
         * Index the stages in sequence they appear in BPF. Then by catching the pre-event of stage change check the index of both stages to
         * disallow going back to a previous stage 
         */
/*
        private static BlockFromGoingToAPreviousStage(executionContext) {
            
            var formContext = executionContext.getFormContext();
            var activeProcess = formContext.data.process.getActiveProcess();
            var processStages = [];
            if (activeProcess !== null) {//create an index of stages in sequence per the BPF and populate an array
                var stageCollection = activeProcess.getStages();
                var activeStage = formContext.data.process.getActiveStage();
                var activeStageName = activeStage.getName();
                if (stageCollection !== null) {
                    stageCollection.forEach(function (stage, stageIndex) {

                        processStages[stageIndex] = stage.getName();
                        
                    });
                }
                //get the stage user is trying to switch to and the active stage
                var selectedStage = executionContext.getEventArgs().getStage();
                var selectedStageName = selectedStage.getName();
                var activeStageIndex = processStages.indexOf(activeStageName);
                var selectedStageIndex = processStages.indexOf(selectedStageName);

                //In case user is going down the index, raise an error and block transition
                if (activeStageIndex !== -1 && selectedStageIndex !== -1) {
                    if (activeStageIndex > selectedStageIndex) {//Backward                    
                        executionContext.getEventArgs().preventDefault();
                        var alertStrings = {
                            confirmButtonLabel: "Ok",
                            text: 'Sorry, it is not possible to go back to a previous stage.',
                            title: "Error"
                        };
                        var alertOptions = { height: 120, width: 260 };
                        Xrm.Navigation.openAlertDialog(alertStrings, alertOptions).then(function (success) {
                            console.log("Error presented to user trying to go back to a previous stage on the BPF.");
                        }, function (error) {
                            console.log("Error occured trying to stop user from going back to a previous stage on the BPF.");
                        });
                        

                    }
                }

            }

        }
        */
         
       /**
      * See 59712
      * This function disable fieldss of BPF stages that are Inactive
      * @param executionContext
      */
        private static DisableInactiveStages(executionContext) {

            var formContext = executionContext.getFormContext();
            var activeProcess = formContext.data.process.getActiveProcess();
            if (activeProcess !== null) {
                var stageCollection = activeProcess.getStages();
                var activeStage = formContext.data.process.getActiveStage();
                var activeStageName = activeStage.getName();
                if (stageCollection !== null) {
                    stageCollection.forEach(function (stage, stageIndex) {

                        if (stage.getName() !== activeStageName) {
                            var stepsCollection = stage.getSteps();

                            stepsCollection.forEach(function (step, stepIndex) {
                            var attributeName = step.getAttribute();
                            if (attributeName != "" || attributeName != null) {

                                BPF.FindAllControlsInProcesForAttributeAndSetState(formContext,attributeName, true);
                                   
                                }
                            });
                        }
                    });
                }
            }

        }


        /**
         * See 59712
        * Finds all repeated controls for an attribute. All repeated fields will have the same locked or unlocked stage of the 
        * currently Active Stage
        * @param executionContext
        */

        private static FindAllControlsInProcesForAttributeAndSetState(formContext, attributeName, lockingFlag) {

            var controlIndex = 0; var bpfField;
            bpfField = formContext.getControl("header_process_" + attributeName);
            //Go through all instances of the same field repeated fields in the BPF
          //  debugger;
            while (bpfField !== null) {

                if (bpfField !== null) {
                    bpfField.setDisabled(lockingFlag);
                }
                controlIndex++;
                bpfField = formContext.getControl("header_process_" + attributeName + "_" + controlIndex);
            }


        }

        /**
         * See 59712
        * Locks down BPF fields of Inactive Stages and after that enable fields of Active Stage. The reason of this sequence
        * is that some fields are duplicated in multiple stages of BPF e.g. Cancel Referral, Status Detail etc. and all of the 
        * repeated fields will have the same locked or unlocked stage of the currently Active Stage
        * @param executionContext
        */
        private static SetBPFFieldsStatus(executionContext) {

            //First disable fields in all currently inactive stages. Duplicate fields also in Active stage will be disabled
            var lockingStatus = true;
            BPF.DisableInactiveStages(executionContext);

            //Enablle fields in currently active stage. Duplicate fields in Inactive stage will be enabled
            var formContext = executionContext.getFormContext();
            var activeStage = formContext.data.process.getActiveStage();
            if (activeStage !== null) {
                var stepsCollection = activeStage.getSteps();

                stepsCollection.forEach(function (step, stepIndex) {

                    var attributeName = step.getAttribute();
                    if (attributeName != "" || attributeName != null) {

                        BPF.FindAllControlsInProcesForAttributeAndSetState(formContext, attributeName, false);

                    }
                });
            }
        }
        
        /*
         */
        private static OnStageChangeEvent(executionContext) {

            BPF.SetBPFFieldsStatus(executionContext);  
           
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

        /**
         * When a person selects the 'Next Stage >' button off the 'New Referral' stage, we need 
         * to prevent the stage change when the field 'hs_cancelreferral' is yes. That is, the 
         * person has selected to cancel the referral, and then clicked next. As we have removed the 
         * other fields from being 'required', the stage would navigate and then the below error 
         * would be thrown as the process is already marked as inactive;
         *      'Invalid stage transition. Stage transition is not allowed on inactive processes.'
         * In addition to this, as we now (#45834) need to support saving when the approving user is blank, 
         * essentially all fields are not mandatory initially. We toggle mandatory status when Submit for Approval 
         * or Cancel Referral values change. Due to this, if both Submit for Approval and also Cancel Referral are 'No' 
         * then also prevent going to the next stage.
         * @param executionContext
         */
        private static PreStageChangeEvent(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
          //  BPF.BlockFromGoingToAPreviousStage(executionContext);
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
            let cancelReferralValue = BPF.GetBooleanFieldValue("hs_cancelreferral", formContext);
            if (!!cancelReferralValue) {
                // The referral is cancelled. Prevent stage change.
                executionContext.getEventArgs().preventDefault();
            }

            let submitForApprovalValue = BPF.GetBooleanFieldValue("hs_submitforapproval", formContext);
            if (!submitForApprovalValue) {
                // Both cancel and submit are No. Prevent moving on
                executionContext.getEventArgs().preventDefault();
            }
            
        }
        /**
        * Runs on form load and locks down approval fields for Child Safety Officer
        * @param executionContext
        */
        private static LockApprovalFieldsForCSO(executionContext) {

            var formContext = executionContext.getFormContext();
            let headerControl = formContext.getControl("header_process_hs_approve");
            let approveControl = formContext.getControl("hs_approve");
            debugger;
            // #55806 SCAN - CSO should not be able to approve a referral (INC200514857)
            if (Unify.SCAN.Common.Helpers.isUserSCANCoordinatorOrSTL()) {

                if (headerControl !== null) {
                    headerControl.setDisabled(false);
                }
                approveControl.setDisabled(true);
            } else {
                if (headerControl !== null) {
                    headerControl.setDisabled(true);
                }
                approveControl.setDisabled(true);
            }
        }

        /**
         * Runs on form load and locks down Acceptance fields for STL
         * @param executionContext
         */
        private static LockAcceptanceFieldsForSTL(executionContext) {

            var formContext = executionContext.getFormContext();
            let headerControl = formContext.getControl("header_process_hs_caseacceptance");
            let acceptanceControl = formContext.getControl("hs_caseacceptance");
            // 55808 SCAN - STL should not be able to Acceptance a referral (INC200514857)
            if (Unify.SCAN.Common.Helpers.isUserBelongsToSCANTeam()) {
                if (headerControl !== null) {
                    headerControl.setDisabled(false);
                }
                acceptanceControl.setDisabled(true);
            } else {
                if (headerControl !== null) {
                    headerControl.setDisabled(true);
                }
                acceptanceControl.setDisabled(true);

            }
        }
    
    }
}