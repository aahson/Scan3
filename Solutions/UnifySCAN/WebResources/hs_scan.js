var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        class Case {
            static OnLoad(executionContext) {
                var _a, _b;
                var formContext = executionContext.getFormContext();
                this.SetReferralRejectionVisibility(executionContext);
                (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptance")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.addOnChange(this.SetReferralRejectionVisibility);
            }
            static SetReferralRejectionVisibility(executionContext) {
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
            }
        }
        SCAN.Case = Case;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        class AgendaItem {
            static OnLoad(executionContext) {
                let formContext = executionContext.getFormContext();
                let hs_team = formContext.getAttribute("hs_team");
                let hs_meetingsession = formContext.getControl("hs_meetingsession");
                hs_meetingsession.addPreSearch((e) => AgendaItem.FilterMeetingSessionsBySelectedTeam(e));
                hs_team.addOnChange((e) => this.FilterMeetingSessionsBySelectedTeam(e));
            }
            /**
             * See Bug 25541: SCAN - Meeting session dropdown doesn't filter by SCAN team
             * @param e
             */
            static FilterMeetingSessionsBySelectedTeam(e) {
                let formContext = e.getFormContext();
                let hs_team = formContext.getAttribute("hs_team");
                let hs_meetingsession = formContext.getControl("hs_meetingsession");
                hs_meetingsession.removePreSearch(AgendaItem.FilterMeetingSessionsBySelectedTeam);
                if (hs_team.getValue() && hs_team.getValue().length != 0) {
                    let teamid = hs_team.getValue()[0].id.replace("{", "").replace("}", "");
                    let filter = `<filter type="and">
                        <condition attribute="hs_team" operator="eq" value="${teamid}" />
                     </filter>`;
                    hs_meetingsession.addCustomFilter(filter);
                }
            }
        }
        SCAN.AgendaItem = AgendaItem;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
//Person Search Power Apps
function openPowerApps(primaryControl) {
    var formContext = primaryControl;
    var Name = (formContext.getAttribute("hs_subjectfullname") != null) ? formContext.getAttribute("hs_subjectfullname").getValue() : null;
    var Address = (formContext.getAttribute("hs_streetaddress") != null) ? formContext.getAttribute("hs_streetaddress").getValue() : null;
    var Suburb = (formContext.getAttribute("hs_suburbtown") != null) ? formContext.getAttribute("hs_suburbtown").getValue() : null;
    var PostCode = (formContext.getAttribute("hs_postcodetext") != null) ? formContext.getAttribute("hs_postcodetext").getValue() : null;
    var Gender = (formContext.getAttribute("hs_genderreference").getValue() != null) ? formContext.getAttribute("hs_genderreference").getValue()[0].name : null;
    var DOB = (formContext.getAttribute("hs_birthdate") != null) ? formContext.getAttribute("hs_birthdate").getValue() : null;
    var PersonId = (formContext.getAttribute("hs_personid") != null) ? formContext.getAttribute("hs_personid").getValue() : null;
    var CRMID = formContext.data.entity.getId();
    var guid = CRMID.substr(1, 36);
    //Gender = (Gender == true) ? "Male" : "Female";
    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_name eq 'PersonSearch_CanvasApp_Id')").then(function success(result) {
        if (result.entities.length > 0) {
            var url = "https://apps.powerapps.com/play/" + result.entities[0].hs_value + "?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&HideNavbar=true";
            Xrm.Navigation.openUrl(url + "&Name=" + Name + "&Address=" + Address + "&Suburb=" + Suburb + "&Postcode=" + PostCode + "&Gender=" + Gender + "&DOB=" + DOB + "&CaseID=" + guid + "&PersonID=" + PersonId);
        }
    }, function (error) {
        console.log(error.message);
        // handle error conditions
    });
}
//Case Details Power Apps
function openCaseDetailsPowerApps(primaryControl) {
    var formContext = primaryControl;
    var PersonID = (formContext.getAttribute("hs_personid") != null) ? formContext.getAttribute("hs_personid").getValue() : null;
    var IsDuplicatePerson = (formContext.getAttribute("hs_isduplicateperson") != null) ? formContext.getAttribute("hs_isduplicateperson").getValue() : null;
    var MasterPersonId = (formContext.getAttribute("hs_masterpersonid") != null) ? formContext.getAttribute("hs_masterpersonid").getValue() : null;
    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_name eq 'CaseDetails_CanvasApp_Id')").then(function success(result) {
        if (result.entities.length > 0) {
            var url = "https://apps.powerapps.com/play/" + result.entities[0].hs_value + "?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&HideNavbar=true";
            Xrm.Navigation.openUrl(url + "&PersonID=" + PersonID + "&IsDuplicatePerson=" + IsDuplicatePerson + "&MasterPersonId=" + MasterPersonId);
        }
    }, function (error) {
        console.log(error.message);
        // handle error conditions
    });
}
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Attendance;
        (function (Attendance) {
            /**
             * Used on the main form for attendance table
            */
            class Main {
            }
            Attendance.Main = Main;
        })(Attendance = SCAN.Attendance || (SCAN.Attendance = {}));
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Attendance;
        (function (Attendance) {
            /** Used on the quick create form for Attendance table */
            class QuickCreate {
                static OnLoad(executionContext) {
                    var _a, _b, _c, _d;
                    var formContext = executionContext.getFormContext();
                    this.LockAttendanceRoleField(executionContext);
                    (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_attendancefor")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.addOnChange(this.SetAttendanceAgency);
                    (_d = (_c = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_person")) === null || _c === void 0 ? void 0 : _c.getAttribute()) === null || _d === void 0 ? void 0 : _d.addOnChange(this.SetAttendanceAgency);
                }
                static LockAttendanceRoleField(executionContext) {
                    var _a;
                    var formContext = executionContext.getFormContext();
                    var attendanceRoleControl = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_attendancerole");
                    if (((_a = attendanceRoleControl === null || attendanceRoleControl === void 0 ? void 0 : attendanceRoleControl.getAttribute()) === null || _a === void 0 ? void 0 : _a.getValue()) === 717710006) {
                        attendanceRoleControl.setDisabled(true);
                    }
                }
                static SetAttendanceAgency(executionContext) {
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
                }
                static OpenQuickCreateForm(primaryControl, selectedControl, primaryEntityTypeName, firstPrimaryItemId) {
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
                }
            }
            Attendance.QuickCreate = QuickCreate;
        })(Attendance = SCAN.Attendance || (SCAN.Attendance = {}));
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
//# sourceMappingURL=scan.js.map