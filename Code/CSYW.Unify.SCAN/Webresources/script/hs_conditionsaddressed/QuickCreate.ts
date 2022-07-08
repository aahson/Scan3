export namespace Unify.SCAN.ConditionAddressed {
    export class QuickCreate {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            //On change events
            let hs_conditiontypes: Xrm.Attributes.StringAttribute = formContext.getAttribute("hs_conditiontypes");
            hs_conditiontypes.addOnChange((e) => QuickCreate.HandleConditionTypeFieldChange(e));
        }       

        /**
         * On change of condition type set visibilty, requirement level and value of Other Details field
         * @param e
         */
        private static HandleConditionTypeFieldChange(e) {
            let formContext: Xrm.FormContext = e.getFormContext();
            let hs_conditiontypes: Xrm.Attributes.StringAttribute = e.getEventSource();
            let hs_details: Xrm.Controls.StringControl = formContext.getControl("hs_details");
            if (hs_conditiontypes.getValue() && hs_conditiontypes.getValue().indexOf("Other") !== -1) {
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