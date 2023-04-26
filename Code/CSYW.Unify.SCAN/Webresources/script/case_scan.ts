namespace Unify.SCAN {

    /**
     * Defines handlers for the Case / Referral form
     */
    export class Case {
        /**
         * Handles the OnLoad event for the form
         * @param executionContext the injected execution context
         */
        public static OnLoad(executionContext: Xrm.Events.EventContext): void {
            const formContext = executionContext.getFormContext();

            this.SetPersonId(executionContext);

            this.ShowPopupAfterAddingChild();
            //68371 SCAN - CRM - Referral - Make 'Owner' read only
            this.setOwnerFieldVisible(formContext);
            window.onunload = this.FormOnUnload;
        }

        public OnSave(_): void { }

        /**
         * Remove session variable used to populate this form.
         */
        private static FormOnUnload(): void {
            sessionStorage.removeItem('personDetails');
        }

        /** See 37512
         * Hides Reactivate Button on Cancelled cases for all users
         * Shows Reactivate Button on Resolves Cases to System Administrator, SCAN Administrator and SCAN Coordinator
         * @param executionContext the injected execution context
         */
        static DisplayReactivateButtonToUsers(executionContext) {

            const formContext = executionContext;
            const state = (formContext.getAttribute("statecode") != null) ?
                formContext.getAttribute("statecode").getValue() : null;
            if (state === 2) {//Hide reactivation from all when case cancelled
                return false;
            }
            else {
                var showActivatebtn = false;
                var roles = Xrm.Utility.getGlobalContext().userSettings.roles;
                if (roles === null) return false;

                roles.forEach(function (item) {
                    if (item.name.toLowerCase() == "system administrator" ||
                        item.name.toLowerCase() == "_scan - administrator" ||
                        item.name.toLowerCase() == "_scan - coordinator") {
                        showActivatebtn = true;
                    }
                });

                return showActivatebtn;

            }
        }

        private static ShowPopupAfterAddingChild() {
            var peopleSearchComplete = sessionStorage.getItem('peopleSearchComplete');
            if (!peopleSearchComplete || peopleSearchComplete.length < 1 || peopleSearchComplete != '1') return;

            // Clean up
            sessionStorage.removeItem('peopleSearchComplete');

            // Show 'OK' notification
            parent.Xrm.Navigation.openAlertDialog({
                confirmButtonLabel: 'OK',
                text: 'Client information is being populated with data from ICMS.\n\u2800\nRecords are complete when addresses are visible - refresh grid to see updates.\n\u2800\nPlease note: blank fields may indicate client information needs to be updated in ICMS.'
            }, { height: 300, width: 260 }).then((_) => { });
        }

        /**
           * Set the 'Person Identifier' in the entity to be handled by the Entity Plugin on Create
           * Set the Subject Full Name on the read-only text input to give the user context as to which Subject Child the referral shall be created for
           * @param executionContext the injected execution context
           */
        private static SetPersonId(executionContext: Xrm.Events.EventContext): void {
            const personDetailStringified = sessionStorage.getItem('personDetails');
            if (personDetailStringified !== null && personDetailStringified !== undefined) {
                const personDetail = JSON.parse(personDetailStringified) as PersonDetail;
                const formContext = executionContext.getFormContext();

                if (personDetail?.names?.length > 0) {
                    formContext.getAttribute('hs_subjectfullname').setValue(personDetail.names[0].formattedName);
                }

                if (personDetail.personID !== null && personDetail.personID !== undefined) {
                    formContext.getAttribute('hs_personid').setValue(personDetail.personID);
                }
            }
        }

        /**
         * Hides tabs and sections in the SCAN Case form.
         * Some logic is based on status, e.g. Draft vs Closed, and some on form type, e.g. Family vs Child.
         * The original source code came from the hs_Case.SectionVisibility webresource. Should check if
         * it's now deprecated.
         */
        public static TabAndSectionVisibility(executionContext: Xrm.Events.EventContext): void {
            // Get form context.
            var formContext = executionContext.getFormContext();

            // Get the form scope.
            var formscope = formContext.getAttribute("hs_casescope").getValue();
            var form = 1;
            switch (formscope) {
                case 717710000: // Family Scope
                    form = 1
                    break;
                case 717710001: // Child Scope
                    form = 2
                    break;
                default:
                    form = 1;
            }

            var formstatus = formContext.getAttribute("statuscode").getValue();
            var status = 2;
            switch (formstatus) {
                case 2: // Draft = Referral
                    status = 1
                    break;
                case 3: // Submitted = Referral
                    status = 1
                    break;
                case 717710012: // Approved = Referral
                    status = 1
                    break;
                case 1: // In Progress = Referral
                    status = 2
                    break;
                case 717710018: // Closed = Referral
                    status = 2
                    break;
                default:
                    status = 2;
            }

            if (status == 1) { // Referral
                this.setSectionVisibility(formContext, "general", "Case_Items", false); // Hide Case Items
            }
            else if (status == 2) { // In Progress
                this.setSectionVisibility(formContext, "general", "Case_Items", true); // Show Case Items
            }


            /* Form tabs:
                general             Case Items
                Information_Tab     Referral Information
                tab_17              Information Forms
                tab_18              Recommendations
                tab_19              Documents
                Completion_Tab      Submit for Approval
            */

            /* Case Items tab- top level sections:
                Referral_Details	REFERRAL DETAILS
                Referral_Criteria	REFERRAL CRITERIA    
                Subject_Children    SUBJECT CHILDREN
                Involved_People		INVOLVED PERSONS
                Case_Stakeholders   INVITED STAKEHOLDERS
                Subject_Details		SUBJECT DETAILS
                Attachments		    Attachments
            */

            if (form == 1) {       // Family Scope
                this.setSectionVisibility(formContext, "general", "Subject_Details", false);    // Hide "SUBJECT DETAILS" section.
                this.setSectionVisibility(formContext, "general", "Case_Stakeholders", true);   // Show "INVITED STAKEHOLDERS" section.
                this.setSectionVisibility(formContext, "general", "Subject_Children", true);    // Show "SUBJECT CHILDREN" section.

                // 48259   SCAN - SCAN Team Case missing from subject child record
                this.setfieldVisibility(formContext, "parentcaseid", false);
                
            }
            else if (form == 2) {   // Subject Scope
                this.setSectionVisibility(formContext, "general", "Subject_Details", true);     // Show "SUBJECT DETAILS" section.
                this.setSectionVisibility(formContext, "general", "Case_Stakeholders", false);  // Hide "INVITED STAKEHOLDERS" section.
                this.setSectionVisibility(formContext, "general", "Subject_Children", false);   // Hide "SUBJECT CHILDREN" section.

                // See User Story #38441.
                this.setTabVisibility(formContext, "Information_Tab", false);                   // Hide "Referral Information" tab.
                this.setTabVisibility(formContext, "tab_17", false);                            // Hide "Information Forms" tab.
                this.setTabVisibility(formContext, "tab_18", false);                            // Hide "Recommendations" tab.
                this.setTabVisibility(formContext, "tab_19", false);                            // Hide "Documents" tab.
                this.setTabVisibility(formContext, "Completion_Tab", false);                    // Hide "Submit for Approval" tab.

                // See User Story #38441.
                this.setSectionVisibility(formContext, "general", "Referral_Details", false);    // Hide "REFERRAL DETAILS" section.
                this.setSectionVisibility(formContext, "general", "Referral_Criteria", false);   // Hide "REFERRAL CRITERIA" section.
                this.setSectionVisibility(formContext, "general", "Involved_People", false);     // Hide "INVOLVED PERSONS" section.

                // 48259   SCAN - SCAN Team Case missing from subject child record
                this.setfieldVisibility(formContext, "parentcaseid", true);
            }
        }
        //68371 SCAN - CRM - Referral - Make 'Owner' read only
        private static setOwnerFieldVisible(formContext) {

            let ownerid: Xrm.Controls.LookupControl = formContext.getControl("header_ownerid")
            if (ownerid != null) {
                if (this.isSysAdmin()) {
                    ownerid.setDisabled(false);
                } else {
                    ownerid.setDisabled(true);
                }
            }
            
        }

        private static setTabVisibility(formContext, tabName, vis): void {
            var tabObj = formContext.ui.tabs.get(tabName);
            tabObj.setVisible(vis);
        }

        private static setSectionVisibility(formContext, tabName, sectionName, vis): void {
            var tabObj = formContext.ui.tabs.get(tabName);
            var sectionObj = tabObj.sections.get(sectionName);
            sectionObj.setVisible(vis);
        }

        private static setfieldVisibility(formContext, fieldname, vis): void {
            var control = formContext.ui.controls.get(fieldname);
            if (control !== null && control !== undefined)
                control.setDisabled(vis);
        }
        //68371 SCAN - CRM - Referral - Make 'Owner' read only
        private static isSysAdmin() {
            var roles = Xrm.Utility.getGlobalContext().userSettings.roles;
            var response = false;
            if (roles === null)
                return response;
            roles.forEach(function (item) {
                if (item.name.toLowerCase() == "system administrator") {
                    response = true;
                }
            });
            return response;
        }

    }

    export class PersonName {
        public formattedName: string;
    }

    export class PersonDetail {
        public personID: string;
        public names: Array<PersonName>;
    }
}

