namespace Unify.SCAN {
    export class Case {
        public static OnLoad(executionContext) {
            var formContext = executionContext.getFormContext();
            this.SetReferralRejectionVisibility(executionContext);
            formContext?.getControl("header_process_hs_caseacceptance")?.getAttribute()?.addOnChange(this.SetReferralRejectionVisibility);
        }

        private static SetReferralRejectionVisibility(executionContext) {
            var formContext = executionContext.getFormContext();
            var REJECTED = 717710001;
            var caseAcceptance = formContext?.getControl("header_process_hs_caseacceptance")?.getAttribute()?.getValue();
            if (caseAcceptance === REJECTED) {
                formContext.getControl("header_process_hs_caseacceptancedetails")?.setVisible(true);
                formContext.getControl("header_process_hs_caseacceptancedetails")?.getAttribute()?.setRequiredLevel("required");
            } else {
                formContext.getControl("header_process_hs_caseacceptancedetails")?.getAttribute()?.setRequiredLevel("none");
                formContext.getControl("header_process_hs_caseacceptancedetails")?.getAttribute()?.setValue(null);
                formContext.getControl("header_process_hs_caseacceptancedetails")?.setVisible(false);
            }
        }
    }
}