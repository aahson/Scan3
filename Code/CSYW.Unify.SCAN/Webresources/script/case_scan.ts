/// <reference path='../types/Xrm.ts' />

namespace Unify.SCAN {
    export class Case {
        public static OnLoad(executionContext) {
            const formContext = executionContext.getFormContext();
            this.SetReferralRejectionVisibility(executionContext);
            formContext?.getControl("header_process_hs_caseacceptance")?.getAttribute()?.addOnChange(this.SetReferralRejectionVisibility);
            this.SetPersonId(executionContext);
        }

        private static SetReferralRejectionVisibility(executionContext) {
            const formContext = executionContext.getFormContext();
            const REJECTED = 717710001;
            const caseAcceptance = formContext?.getControl("header_process_hs_caseacceptance")?.getAttribute()?.getValue();
            if (caseAcceptance === REJECTED) {
                formContext?.getControl("header_process_hs_caseacceptancedetails")?.setVisible(true);
                formContext?.getControl("header_process_hs_caseacceptancedetails")?.getAttribute()?.setRequiredLevel("required");
            } else {
                formContext?.getControl("header_process_hs_caseacceptancedetails")?.getAttribute()?.setRequiredLevel("none");
                formContext?.getControl("header_process_hs_caseacceptancedetails")?.getAttribute()?.setValue(null);
                formContext?.getControl("header_process_hs_caseacceptancedetails")?.setVisible(false);
            }
        }

        public static CheckRole(executionContext) {

            var formContext = executionContext;
            var globalContext = Xrm.Utility.getGlobalContext();
            var currentUserRoles = globalContext.userSettings.roles;
            var state = (formContext.getAttribute("statecode") != null) ?
                formContext.getAttribute("statecode").getValue() : null;
            var isAdmin = false;
            var shouldHideReactivateButton = false;
            currentUserRoles.forEach(function (item) {
                if (state == '2') {//Cancelled case
                    if (item.name.toLowerCase() == "_scan - administrator" ||
                        item.name.toLowerCase() == "_scan - coordinator") {
                        shouldHideReactivateButton = true;
                    }
                }
                if (item.name.toLowerCase() == "system administrator") {
                    isAdmin = true;
                }

            });

            if (isAdmin) {
                return true;
            }
            else {
                if (shouldHideReactivateButton)
                    return false;
            }

        }

        private static SetPersonId(_) {
            const personDetailStringified = sessionStorage.getItem("personDetails");
            
            if (personDetailStringified !== null && personDetailStringified !== undefined) {
                const personDetail = JSON.parse(personDetailStringified) as PersonDetail;
                if (personDetail.names.length > 0) {
                    Xrm.Page.getAttribute('hs_subjectfullname').setValue(personDetail.names[0].formattedName);
                }

                if (personDetail.personID !== null && personDetail.personID !== undefined) {
                    Xrm.Page.getAttribute('hs_personid').setValue(personDetail.personID);
                }
            }
        }
    }

    export class PersonDetail {
        public personID: string;
        public names: Array<PersonName>;
    }

    export class PersonName {
        public formattedName: string;
    }
}