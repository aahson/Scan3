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
            this.SetReferralRejectionVisibility(executionContext);
            formContext?.getControl<Xrm.Controls.StandardControl>('header_process_hs_caseacceptance')?.getAttribute()?.addOnChange(this.SetReferralRejectionVisibility);
            this.SetPersonId(executionContext);

            window.onunload = this.FormOnUnload;
        }

        public OnSave(_): void { }

        /**
         * Remove session variable used to populate this form.
         */
        private static FormOnUnload() : void {
            sessionStorage.removeItem('personDetails');
        }

        /**
         * Set visibility on 'Referral Rejection' field.
         * @param executionContext the injected execution context
         */
        private static SetReferralRejectionVisibility(executionContext: Xrm.Events.EventContext): void {
            const formContext = executionContext.getFormContext();
            const REJECTED = 717710001;
            const caseAcceptance = formContext?.getControl<Xrm.Controls.StandardControl>('header_process_hs_caseacceptance')?.getAttribute()?.getValue();
            if (caseAcceptance === REJECTED) {
                formContext?.getControl<Xrm.Controls.StandardControl>('header_process_hs_caseacceptancedetails')?.setVisible(true);
                formContext?.getControl<Xrm.Controls.StandardControl>('header_process_hs_caseacceptancedetails')?.getAttribute()?.setRequiredLevel('required');
            } else {
                formContext?.getControl<Xrm.Controls.StandardControl>('header_process_hs_caseacceptancedetails')?.getAttribute()?.setRequiredLevel('none');
                formContext?.getControl<Xrm.Controls.StandardControl>('header_process_hs_caseacceptancedetails')?.getAttribute()?.setValue(null);
                formContext?.getControl<Xrm.Controls.StandardControl>('header_process_hs_caseacceptancedetails')?.setVisible(false);
            }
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

                if (personDetail.names.length > 0) {
                    formContext.getAttribute('hs_subjectfullname').setValue(personDetail.names[0].formattedName);
                }

                if (personDetail.personID !== null && personDetail.personID !== undefined) {
                    formContext.getAttribute('hs_personid').setValue(personDetail.personID);
                }
            }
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