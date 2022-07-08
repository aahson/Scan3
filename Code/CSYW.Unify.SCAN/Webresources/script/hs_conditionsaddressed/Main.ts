export namespace Unify.SCAN.ConditionAddressed {
    export class Main {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            Main.SetOtherDetailsFiedlVisibility(formContext);

            //On change events
            let hs_conditiontype: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_conditiontype");
            hs_conditiontype.addOnChange((e) => Main.HandleConditionTypeFieldChange(e));
        }

        /**
         * Only run this function if form type is not create
         * @param formContext
         */
        private static SetOtherDetailsFiedlVisibility(formContext: Xrm.FormContext) {
            if (formContext.ui.getFormType() !== 1) {
                let hs_conditiontype: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_conditiontype");
                let hs_details: Xrm.Controls.StringControl = formContext.getControl("hs_details");
                if (hs_conditiontype.getValue() && hs_conditiontype.getValue().length !== 0
                    && hs_conditiontype.getValue()[0].name.indexOf("Other") !== -1) {
                    hs_details.setVisible(true);
                    hs_details.getAttribute().setRequiredLevel("required");
                } else {
                    hs_details.getAttribute().setRequiredLevel("none");
                    hs_details.setVisible(false);
                }
            }
        }

        /**
         * On change of condition type set visibilty, requirement level and value of Other Details field
         * @param e
         */
        private static HandleConditionTypeFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();
            let hs_conditiontype: Xrm.Attributes.LookupAttribute = e.getEventSource();
            let hs_details: Xrm.Controls.StringControl = formContext.getControl("hs_details");
            if (hs_conditiontype.getValue() && hs_conditiontype.getValue().length !== 0
                && hs_conditiontype.getValue()[0].name.indexOf("Other") !== -1) {
                hs_details.setVisible(true);
                hs_details.getAttribute().setRequiredLevel("required");
            } else {
                hs_details.getAttribute().setValue(null);
                hs_details.getAttribute().setRequiredLevel("none");
                hs_details.setVisible(false);
            }

        }
    }
}