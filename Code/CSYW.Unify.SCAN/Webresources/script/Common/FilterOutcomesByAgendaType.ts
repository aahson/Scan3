namespace Unify.SCAN.Common {
    export class FilterOutcomeTypeByAgendaType {
        formContext: Xrm.FormContext;
        outcomeTypeControl: Xrm.Controls.LookupControl;
        /**
         * @param formContext
         * @param outcomeControlName
         */
        private constructor(formContext: Xrm.FormContext,  outcomeControlName: string) {

            this.formContext = formContext;
            this.outcomeTypeControl = this.formContext.getControl(outcomeControlName);
            this.outcomeTypeControl.addPreSearch((e) => this.FilterOutcomeTypesByCPDAgendaItemType(e));

        }

        private FilterOutcomeTypesByCPDAgendaItemType(e) {

            this.outcomeTypeControl.removePreSearch(this.FilterOutcomeTypesByCPDAgendaItemType);
            let filter = `<filter type="and">
                    <condition attribute="hs_name" operator="like" value="%CPD%" />
                    </filter>`;

            this.outcomeTypeControl.addCustomFilter(filter);
            
        }

        /**
         * Sets up the form the outcome type lookup.
         * 
         * @param formContext
         * @param outcomeControlName
         */
        public static Initialise(formContext: Xrm.FormContext, outcomeControlName: string) {
            new FilterOutcomeTypeByAgendaType(formContext, outcomeControlName);
        }
    }
}