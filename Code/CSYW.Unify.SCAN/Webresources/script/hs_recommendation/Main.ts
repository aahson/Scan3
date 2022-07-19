namespace Unify.SCAN.Recommendation {

    export class Main {

        public static OnLoad(executionContext) {

                //Make form read-only. All changes will be done in Agenda Items
                var formContext = executionContext.getFormContext();
                var controls = formContext.ui.controls.get();
                for (var i in controls) {
                    var control = controls[i];
                    if (control.getDisabled && control.setDisabled && !control.getDisabled()) {
                        control.setDisabled(true);
                    }
                
            }


        }
    }
}