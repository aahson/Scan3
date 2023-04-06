namespace Unify.SCAN {
    export class InformationRecord {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            this.LockApprovalFields(executionContext);
            this.SetPromptText(executionContext);
            this.SetDefaultAgencyToDCSYW(executionContext);
            //OnChange events
            let hs_approve: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_approve");
            hs_approve.addOnChange((e) => this.SetDCSYWApprover(e));

            //User story #53787
            let hs_submit: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_submitforapproval");
            hs_submit.addOnChange((e) => this.SetDCSYWSubmitter(e));

            //User Story #63567
            let hs_requeststakeholders: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_requestfurtherinvitedstakeholders");
            hs_requeststakeholders.addOnChange((e) => this.ShowHideContributingStakeholdersGird(e));
            this.ShowHideContributingStakeholdersGird(executionContext);
            this.ShowHideInformationTab(executionContext);
        }

        /**
        * SCAN - CRM - Information Forms - Only display information forms that are either DCYJMA or
        * approved by other agencies (US #66508)
        * @param executionContext
        */
        public static OnSave(executionContext): void
        {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_approve: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_approve");

            if (hs_approve.getValue()) {
                var infotab = formContext.ui.tabs.get("tab_3");
                if (!!infotab)
                    infotab.setVisible(true);
            }
        }


        /**
        * On submit set DCSYW user to current user (User story #53787)
        * @param executionContext
        */
        private static SetDCSYWSubmitter(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_submit: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_submitforapproval");
            //Check value contains data
            if (hs_submit.getValue()) {
                let hs_submittinguser: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_submittinguser");
                //Set to current user
                let userSettings: Xrm.UserSettings = Xrm.Utility.getGlobalContext().userSettings;
                let currentUserLookup = new Array();
                currentUserLookup[0] = new Object();
                currentUserLookup[0].id = userSettings.userId;
                currentUserLookup[0].name = userSettings.userName;
                currentUserLookup[0].entityType = "systemuser";
                hs_submittinguser.setValue(currentUserLookup);
            }

        }
        /**
         * On Approve set DCSYW user to current user
         * Also, auto populate the ApprovedDate to today.
         * On unapproving, clear the date field.
         * @param executionContext
         */
        private static SetDCSYWApprover(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_approve: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_approve");

            //Check form type is create
            if (hs_approve.getValue()) {
                let hs_approvinginternaluser: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_approvinginternaluser");
                //Set to current user
                let userSettings: Xrm.UserSettings = Xrm.Utility.getGlobalContext().userSettings;
                let currentUserLookup = new Array();
                currentUserLookup[0] = new Object();
                currentUserLookup[0].id = userSettings.userId;
                currentUserLookup[0].name = userSettings.userName;
                currentUserLookup[0].entityType = "systemuser";
                hs_approvinginternaluser.setValue(currentUserLookup);

                formContext.getAttribute("hs_approveddate").setValue(new Date());

                // Ensure the field value will be submitted. Remove the 'disabled' attribute
                var dateEl = document.querySelector("input[data-id='hs_approveddate.fieldControl-date-time-input']");
                if (!dateEl) return;
                dateEl.removeAttribute('disabled');
            }
            else {
                formContext.getAttribute("hs_approveddate").setValue(null);
            }
        }

        /**
         * Runs on form load and locks down approval fields for Child Safety Officer
         * 
         * 65609 - Updated function name to make it generic as approver field is locked for all
         * @param executionContext
         */
        private static LockApprovalFields(executionContext) {
            var formContext = executionContext.getFormContext();

            /*See #65609
             * Lock Agency Approver for CRM users ONLY not portal
             */
            formContext.getControl("hs_approvingexternaluser").setDisabled(true);
            // #39196 excluding TL role  
            if (Unify.SCAN.Common.Helpers.CurrentUserHasRole("_SCAN - Child Safety Officer") && !Unify.SCAN.Common.Helpers.CurrentUserHasRole("_SCAN - Team Leader")) {
                formContext.getControl("hs_approve").setDisabled(true);
                formContext.getControl("hs_returntosubmitter").setDisabled(true);
                formContext.getControl("hs_approvalcomments").setDisabled(true);

                formContext.getControl("hs_approveddate").setDisabled(true);
            }
        }

        private static SetPromptText(executionContext) {
            var formContext = executionContext.getFormContext();
            var formType = formContext.ui.getFormType();
            //If formtype is Create, set information related fields on form     
            if (formType === 1) {
                var CI = "Cultural Information";
                var ISP = "Information Summary Prompt";
                var IS = "Invited Stakeholders";
                 //28987 PROD - Portal - Context for 'Cultural Information' and 'Summary of Relevant Information' is missing on New Information Form
                Xrm.WebApi.retrieveMultipleRecords("hs_formsubmissionpromptreferences", "?$select=hs_name,hs_prompttext&$filter=hs_name eq '" + CI + "' or  hs_name eq  '" + ISP + "' or hs_name eq '" + IS + "'").then(
                    function success(result) {
                        for (var i = 0; i < result.entities.length; i++) {
                            var hs_name = result.entities[i].hs_name;
                            var hs_prompttext = result.entities[i].hs_prompttext;
                            if (hs_name == CI) {
                                formContext.getAttribute("hs_culturalprompttext").setValue(hs_prompttext);
                            }
                            else if (hs_name == ISP) {
                                formContext.getAttribute("hs_informationsummaryprompt").setValue(hs_prompttext);
                            }
                            else if (hs_name == IS) {
                                formContext.getAttribute("hs_stakeholderprompttext").setValue(hs_prompttext);
                            }
                        }
                    },
                    function (error) {
                        console.log(error.message);
                    }
                );

            }
        }

        /**
         * See Bug 50507: Default Agency to DCSYW on create
         * @param e 
         */
        private static SetDefaultAgencyToDCSYW(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            //Check form type is create
            if (formContext.ui.getFormType() === 1) {
                let hs_agency: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_agency");
                let hs_submittinguser: Xrm.Controls.LookupControl = formContext.getControl("hs_submittinguser");

                Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_key eq 'DCSYW_Organisation_Id')").then(
                    function success(result) {
                        if (result.entities.length > 0) {
                            let agencyLookup = new Array();
                            agencyLookup[0] = new Object();
                            agencyLookup[0].id = result.entities[0].hs_value;
                            agencyLookup[0].name = "Department of Child Safety, Youth and Women";
                            agencyLookup[0].entityType = "account";
                            hs_agency.setValue(agencyLookup);

                            //Set to current user
                            let userSettings: Xrm.UserSettings = Xrm.Utility.getGlobalContext().userSettings;
                            let currentUserLookup = new Array();
                            currentUserLookup[0] = new Object();
                            currentUserLookup[0].id = userSettings.userId;
                            currentUserLookup[0].name = userSettings.userName;
                            currentUserLookup[0].entityType = "systemuser";
                            hs_submittinguser.getAttribute().setValue(currentUserLookup);
                        }
                    },
                    function (error) {
                        console.log(error.message);
                    }
                );
            }
        }

        /**
        * SCAN - (Requested Stakeholder) - Hide [Information Form] 'Requested Invited Stakeholder' 
        * information until 'yes' is selected (US #63567)
        * @param executionContext
        */

        private static ShowHideContributingStakeholdersGird(executionContext) {
            var formContext = executionContext.getFormContext();
            let invitiedstakeholders = (formContext.getAttribute("hs_requestfurtherinvitedstakeholders") != null) ?
                formContext.getAttribute("hs_requestfurtherinvitedstakeholders").getValue() : null;

            let stakeholderssubgrid = formContext.getControl("subgrid_contributing_stakeholders")
            if (stakeholderssubgrid != null) {
                if (invitiedstakeholders === true) {
                    stakeholderssubgrid.setVisible(true);
                }
                else {
                    stakeholderssubgrid.setVisible(false);
                }
            }
        }

        /**
       * SCAN - CRM - Information Forms - Only display information forms that are either DCYJMA or
       * approved by other agencies (US #66508)
       * @param executionContext
       */
        private static ShowHideInformationTab(executionContext): void {
            var formContext = executionContext.getFormContext();
            var userid = null;
            var agencyid = null;
            let hs_approve: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_approve");
            userid = Xrm.Utility.getGlobalContext().userSettings.userId;
            if (formContext.getAttribute("hs_agency").getValue() === null)
                return
            agencyid = formContext.getAttribute("hs_agency").getValue()[0].id;
            if (userid != null && agencyid != null) {
                var fetchXml = "?fetchXml=<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>" +
                    "<entity name='hs_portalteammembership'>" +
                    "<attribute name='hs_portalteammembershipid' />" +
                    "<attribute name='hs_name' />" +
                    "<attribute name='hs_agency' />" +
                    "<attribute name='hs_user' />" +
                    "<order attribute='hs_name' descending='false' />" +
                    "<filter type='and'>" +
                    "<condition attribute='hs_agency' operator='eq' uitype='account' value='" + agencyid + "'/>" +
                    "<condition attribute='hs_user' operator='eq'  uitype='systemuser' value='" + userid + "'/>" +
                    "</filter>" +
                    "</entity>" +
                    "</fetch>";
                Xrm.WebApi.retrieveMultipleRecords("account", fetchXml).then(function success(result) {
                    var infotab = formContext.ui.tabs.get("tab_3");
                    if (result.entities.length === 0) {
                        if (hs_approve.getValue()) {
                            if (!!infotab)
                                infotab.setVisible(true);
                        } else {

                            if (!!infotab)
                                infotab.setVisible(false);
                        }
                    }
                }, function (error) {
                    console.log(error.message);
                });
            }

        }
    }
}