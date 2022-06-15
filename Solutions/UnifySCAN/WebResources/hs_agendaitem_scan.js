var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var hsAgendaItem = /** @class */ (function () {
            function hsAgendaItem() {
            }
            hsAgendaItem.OnLoad = function (executionContext) {
                var _this = this;
                var formContext = executionContext.getFormContext();
                var hs_team = formContext.getAttribute("hs_team");
                var hs_meetingsession = formContext.getControl("hs_meetingsession");
                hs_meetingsession.addPreSearch(function (e) { return hsAgendaItem.FilterMeetingSessionsBySelectedTeam(e); });
                hs_team.addOnChange(function (e) { return _this.FilterMeetingSessionsBySelectedTeam(e); });
            };
            /**
             * See Bug 25541: SCAN - Meeting session dropdown doesn't filter by SCAN team
             * @param e
             */
            hsAgendaItem.FilterMeetingSessionsBySelectedTeam = function (e) {
                var formContext = e.getFormContext();
                var hs_team = formContext.getAttribute("hs_team");
                var hs_meetingsession = formContext.getControl("hs_meetingsession");
                hs_meetingsession.removePreSearch(function (e) { return hsAgendaItem.FilterMeetingSessionsBySelectedTeam(e); });
                if (hs_team.getValue() && hs_team.getValue().length != 0) {
                    var teamid = hs_team.getValue()[0].id.replace("{", "").replace("}", "");
                    var filter = "<filter type=\"and\">\n                        <condition attribute=\"hs_team\" operator=\"eq\" value=\"" + teamid + "\" />\n                     </filter>";
                    hs_meetingsession.addCustomFilter(filter);
                }
            };
            return hsAgendaItem;
        }());
        SCAN.hsAgendaItem = hsAgendaItem;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
//# sourceMappingURL=hs_agendaitem_scan.js.map