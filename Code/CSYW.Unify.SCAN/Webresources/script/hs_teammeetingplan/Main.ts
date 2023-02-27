namespace Unify.SCAN.TeamMeetingPlan {
    export class Main {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            Main.LockAutoCreateField(executionContext);

        }
            // See US 57754: Autocreate meetings flag should follow the Status Reason
        public static OnSave(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            Main.LockAutoCreateField(executionContext);

        }

        private static LockAutoCreateField(executionContext) {
            var formContext = executionContext.getFormContext();
            let autocreateMeetings = formContext.getControl("hs_autocreatemeetings")
            let statusCode = formContext.getAttribute("statuscode");
            if (statusCode.getValue() === 717710000) {//Status Reason is Draft
                autocreateMeetings.setDisabled(true);
            }
            else {
                autocreateMeetings.setDisabled(false);
            }
        

        }
    }
}