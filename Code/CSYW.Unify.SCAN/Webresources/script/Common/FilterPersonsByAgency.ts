namespace Unify.SCAN.Common {
    export class FilterPersonsByAgency {
        formContext: Xrm.FormContext;
        agencyAttribute: Xrm.Attributes.LookupAttribute;
        personControl: Xrm.Controls.LookupControl;
        /**
         * @param formContext
         * @param agencyAttributeName
         * @param personControlName
         */
        private constructor(formContext: Xrm.FormContext, agencyAttributeName: string, personControlName: string) {
            this.formContext = formContext;

            this.agencyAttribute = this.formContext.getAttribute(agencyAttributeName);
            this.personControl = this.formContext.getControl(personControlName);

            this.personControl.addPreSearch((e) => this.FilterPersonsBySelectedAgency(e));
            this.agencyAttribute.addOnChange((e) => this.FilterPersonsBySelectedAgency(e));
        }

        private FilterPersonsBySelectedAgency(e) {

            this.personControl.removePreSearch(this.FilterPersonsBySelectedAgency);

            if (this.agencyAttribute.getValue() && this.agencyAttribute.getValue().length != 0) {

                let agencyId = this.agencyAttribute.getValue()[0].id.replace("{", "").replace("}", "");

                let filter = `<filter type="and">
                        <condition attribute="parentcustomerid" operator="eq" value="${agencyId}" />
                     </filter>`;

                this.personControl.addCustomFilter(filter);
            }
        }

        /**
         * Sets up the form so that when the agency changes, the person lookup will filter by the selected agencyed.
         * This can be used on any form where there is an agency lookup and a person lookup
         * @param formContext
         * @param scanTeamAttributeName
         * @param meetingSessionControlName
         */
        public static Initialise(formContext: Xrm.FormContext, agencyAttributeName: string, personControlName: string) {
            new FilterPersonsByAgency(formContext, agencyAttributeName, personControlName);
        }
    }
}