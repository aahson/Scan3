export namespace Unify.SCAN.Outcome {
    export class Main {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // See Bug 43745: SCAN - Meeting session dropdown doesn't filter by SCAN team
            // Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_scanteam", "hs_reviewmeeting");
        }
    }
}