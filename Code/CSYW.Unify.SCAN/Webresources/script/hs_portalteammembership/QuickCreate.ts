namespace Unify.SCAN.TeamMembership {

    export class QuickCreate {

        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // See User Story 28426: SCAN-When adding a team membership, agency users should be filtered out as per the selected agency
            Common.FilterPersonsByAgency.Initialise(formContext, "hs_agency", "hs_person");
        }
    }
}