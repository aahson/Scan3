var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Case = /** @class */ (function () {
            function Case() {
            }
            Case.OnLoad = function (executionContext) {
                var _a, _b;
                var formContext = executionContext.getFormContext();
                this.SetReferralRejectionVisibility(executionContext);
                (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptance")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.addOnChange(this.SetReferralRejectionVisibility);
            };
            Case.SetReferralRejectionVisibility = function (executionContext) {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
                var formContext = executionContext.getFormContext();
                var REJECTED = 717710001;
                var caseAcceptance = (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptance")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.getValue();
                if (caseAcceptance === REJECTED) {
                    (_c = formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _c === void 0 ? void 0 : _c.setVisible(true);
                    (_e = (_d = formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _d === void 0 ? void 0 : _d.getAttribute()) === null || _e === void 0 ? void 0 : _e.setRequiredLevel("required");
                }
                else {
                    (_g = (_f = formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _f === void 0 ? void 0 : _f.getAttribute()) === null || _g === void 0 ? void 0 : _g.setRequiredLevel("none");
                    (_j = (_h = formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _h === void 0 ? void 0 : _h.getAttribute()) === null || _j === void 0 ? void 0 : _j.setValue(null);
                    (_k = formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _k === void 0 ? void 0 : _k.setVisible(false);
                }
            };
            return Case;
        }());
        SCAN.Case = Case;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
//# sourceMappingURL=case_scan.js.map