namespace Unify.SCAN.Outcome {
    /** Used on the quick create form for Attendance table */
    export class QuickCreate {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            /**
             * See Bug 31728: SCAN - Outcome has extra field 'Outcome Summary'
             * @param e
             */
            let hs_outcomename: Xrm.Controls.LookupControl = formContext.getControl("hs_name");
            hs_outcomename.setVisible(false);

        }
    }
}