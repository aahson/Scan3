namespace Unify.SCAN.Attendance {
    /**
     * Used on the Main form for Attendance table
    */
    export class Main {

        public static OnLoad(executionContext: Xrm.Events.EventContext) {
            let formContext = executionContext.getFormContext();

            Main.HideDeprecatedAttendanceStatusChoices(formContext);
        }

        /**
         * #31776 hide deprecated optionset values;  show the option set if it was previously selected
         * @param formContext
         */
        private static HideDeprecatedAttendanceStatusChoices(formContext: Xrm.FormContext) {

            let hs_statusdetail: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_statusdetail"); // the "Attendance Status field"

            var currentValue = hs_statusdetail.getValue();

            let optionsToRemove = [
                717710001, //Partial Attendance
                717710003, //Attended Remotely
                717710004, //Pre - Arranged Absence
                717710005, //Absent
                717710006, //Substituted by Proxy
                717710007  //Cancelled
            ];

            hs_statusdetail.controls.forEach(ctrl => {
                optionsToRemove.forEach(option => {
                    if (option != currentValue) {
                        ctrl.removeOption(option);
                    }
                });
            })
        }
    }
}