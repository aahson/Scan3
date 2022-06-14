var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Attendance = /** @class */ (function () {
            function Attendance() {
            }
            Attendance.OnLoad = function (executionContext) {
                var _a, _b, _c, _d;
                var formContext = executionContext.getFormContext();
                this.LockAttendanceRoleField(executionContext);
                (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_attendancefor")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.addOnChange(this.SetAttendanceAgency);
                (_d = (_c = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_person")) === null || _c === void 0 ? void 0 : _c.getAttribute()) === null || _d === void 0 ? void 0 : _d.addOnChange(this.SetAttendanceAgency);
            };
            Attendance.LockAttendanceRoleField = function (executionContext) {
                var _a;
                var formContext = executionContext.getFormContext();
                var attendanceRoleControl = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_attendancerole");
                if (((_a = attendanceRoleControl === null || attendanceRoleControl === void 0 ? void 0 : attendanceRoleControl.getAttribute()) === null || _a === void 0 ? void 0 : _a.getValue()) === 717710006) {
                    attendanceRoleControl.setDisabled(true);
                }
            };
            Attendance.SetAttendanceAgency = function (executionContext) {
                var formContext = executionContext.getFormContext();
                var attendanceFor = formContext.getAttribute("hs_attendancefor").getValue();
                //This need to be fixed
                var dcsywid = new Array();
                dcsywid[0] = new Object();
                dcsywid[0].id = "{06eede36-785e-ea11-a811-000d3acacf4a}"; // GUID of the lookup id
                dcsywid[0].name = "Department of Child Safety, Youth and Women"; // Name of the lookup
                dcsywid[0].entityType = "account"; //Entity Type of the lookup entity
                if (attendanceFor) {
                    formContext.getControl("hs_attendancefor").clearNotification(1001);
                    //If Attendace For is DCSYW attendee, set Agency to DCSYW
                    if (attendanceFor === 717710001) {
                        formContext.getAttribute("hs_agency").setValue(dcsywid);
                    }
                    if (attendanceFor === 717710000) {
                        var invitedStakeholder = formContext.getAttribute("hs_person").getValue();
                        formContext.getAttribute("hs_agency").setValue(null);
                        if (invitedStakeholder != null) {
                            var fetchXml = "?fetchXml=<fetch version = '1.0' output-format='xml-platform' mapping = 'logical' distinct = 'false' > " +
                                "<entity name='contact'>" +
                                "<attribute name='contactid' />" +
                                "<attribute name='parentcustomerid' />" +
                                "<filter type='and'>" +
                                "<condition attribute='contactid' operator='eq' value='" + invitedStakeholder[0].id + "' />" +
                                "</filter>" +
                                "</entity>" +
                                "</fetch>";
                            Xrm.WebApi.retrieveMultipleRecords("contact", fetchXml).then(function success(result) {
                                var agency = new Array();
                                agency[0] = new Object();
                                agency[0].id = result.entities[0]._parentcustomerid_value;
                                agency[0].name = result.entities[0]["_parentcustomerid_value@OData.Community.Display.V1.FormattedValue"];
                                agency[0].entityType = "account";
                                formContext.getAttribute("hs_agency").setValue(agency);
                            }, function (error) {
                                console.log(error.message);
                                // handle error conditions
                            });
                        }
                    }
                }
                else {
                    formContext.getControl("hs_attendancefor").setNotification("Attendance For Can't be Null", 1001);
                }
            };
            Attendance.OpenQuickCreateForm = function (primaryControl, selectedControl, primaryEntityTypeName, firstPrimaryItemId) {
                var formContext = primaryControl;
                var subGridName = selectedControl.getName();
                var entityFormOptions = {};
                entityFormOptions["entityName"] = "hs_attendance";
                entityFormOptions["useQuickCreateForm"] = true;
                // Set default values
                var formParameters = {};
                if (subGridName === "subgrid_invited_stakeholders" || subGridName === "subgrid_contributing_stakeholders") {
                    formParameters["hs_attendancerole"] = 717710006;
                }
                if (primaryEntityTypeName === "incident") {
                    formParameters["hs_incident"] = firstPrimaryItemId;
                    formParameters["hs_incidenttype"] = primaryEntityTypeName;
                }
                else if (primaryEntityTypeName === "hs_agendaitem") {
                    formParameters["hs_agendaitem"] = firstPrimaryItemId;
                    formParameters["hs_agendaitemtype"] = primaryEntityTypeName;
                }
                else if (primaryEntityTypeName === "hs_informationrecord") {
                    formParameters["hs_informationform"] = firstPrimaryItemId;
                    formParameters["hs_informationformtype"] = primaryEntityTypeName;
                }
                // Open the form.
                Xrm.Navigation.openForm(entityFormOptions, formParameters).then(function (success) {
                    console.log(success);
                }, function (error) {
                    console.log(error);
                });
            };
            return Attendance;
        }());
        SCAN.Attendance = Attendance;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
//# sourceMappingURL=hs_attendance_quickcreate.js.map