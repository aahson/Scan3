export namespace Unify.SCAN.Common {
    export class FilterMeetingSessionByTeam {
        formContext: Xrm.FormContext;
        scanTeamAttribute: Xrm.Attributes.LookupAttribute;
        meetingSessionControl: Xrm.Controls.LookupControl;
        /**
         * @param formContext
         * @param scanTeamAttributeName
         * @param meetingSessionControlName
         */
        private constructor(formContext: Xrm.FormContext, scanTeamAttributeName: string, meetingSessionControlName: string) {

            this.formContext = formContext;

            this.scanTeamAttribute= this.formContext.getAttribute(scanTeamAttributeName);
            this.meetingSessionControl = this.formContext.getControl(meetingSessionControlName);

            this.meetingSessionControl.addPreSearch((e) => this.FilterMeetingSessionsBySelectedTeam(e));
            this.scanTeamAttribute.addOnChange((e) => this.FilterMeetingSessionsBySelectedTeam(e));
        }

        private FilterMeetingSessionsBySelectedTeam(e) {

            this.meetingSessionControl.removePreSearch(this.FilterMeetingSessionsBySelectedTeam);

            if (this.scanTeamAttribute.getValue() && this.scanTeamAttribute.getValue().length != 0) {

                let teamid = this.scanTeamAttribute.getValue()[0].id.replace("{", "").replace("}", "");

                let filter = `<filter type="and">
                        <condition attribute="hs_team" operator="eq" value="${teamid}" />
                     </filter>`;

                this.meetingSessionControl.addCustomFilter(filter);
            }
        }

        /**
         * Sets up the form so that when the scan team changes, the meeting session lookup will filter by the select teams.
         * This can be used on any form where there is a scan team lookup, and a meeting session lookup
         * @param formContext
         * @param scanTeamAttributeName
         * @param meetingSessionControlName
         */
        public static Initialise(formContext: Xrm.FormContext, scanTeamAttributeName: string, meetingSessionControlName: string) {
            new FilterMeetingSessionByTeam(formContext, scanTeamAttributeName, meetingSessionControlName);
        }
    }
}