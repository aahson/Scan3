var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Case = (function () {
            function Case() {
            }
            Case.OnLoad = function (executionContext) {
                var _a, _b;
                var formContext = executionContext.getFormContext();
                this.SetReferralRejectionVisibility(executionContext);
                (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptance")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.addOnChange(this.SetReferralRejectionVisibility);
                this.SetPersonId(executionContext);
            };
            Case.SetReferralRejectionVisibility = function (executionContext) {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
                var formContext = executionContext.getFormContext();
                var REJECTED = 717710001;
                var caseAcceptance = (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptance")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.getValue();
                if (caseAcceptance === REJECTED) {
                    (_c = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _c === void 0 ? void 0 : _c.setVisible(true);
                    (_e = (_d = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _d === void 0 ? void 0 : _d.getAttribute()) === null || _e === void 0 ? void 0 : _e.setRequiredLevel("required");
                }
                else {
                    (_g = (_f = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _f === void 0 ? void 0 : _f.getAttribute()) === null || _g === void 0 ? void 0 : _g.setRequiredLevel("none");
                    (_j = (_h = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _h === void 0 ? void 0 : _h.getAttribute()) === null || _j === void 0 ? void 0 : _j.setValue(null);
                    (_k = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("header_process_hs_caseacceptancedetails")) === null || _k === void 0 ? void 0 : _k.setVisible(false);
                }
            };
            Case.HideReactivateButtonforall = function (executionContext) {
                var formContext = executionContext;
                var state = (formContext.getAttribute("statecode") != null) ?
                    formContext.getAttribute("statecode").getValue() : null;
                if (state == '2') {
                    return false;
                }
            };
            Case.SetPersonId = function (_) {
                var personDetailStringified = sessionStorage.getItem("personDetails");
                if (personDetailStringified !== null && personDetailStringified !== undefined) {
                    var personDetail = JSON.parse(personDetailStringified);
                    if (personDetail.names.length > 0) {
                        Xrm.Page.getAttribute('hs_subjectfullname').setValue(personDetail.names[0].formattedName);
                    }
                    if (personDetail.personID !== null && personDetail.personID !== undefined) {
                        Xrm.Page.getAttribute('hs_personid').setValue(personDetail.personID);
                    }
                }
            };
            return Case;
        }());
        SCAN.Case = Case;
        var PersonDetail = (function () {
            function PersonDetail() {
            }
            return PersonDetail;
        }());
        SCAN.PersonDetail = PersonDetail;
        var PersonName = (function () {
            function PersonName() {
            }
            return PersonName;
        }());
        SCAN.PersonName = PersonName;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var AgencyResponse = (function () {
            function AgencyResponse() {
            }
            AgencyResponse.OnLoad = function (executionContext) {
                var _this = this;
                var formContext = executionContext.getFormContext();
                var hs_respondingagency = formContext.getAttribute("hs_respondingagency");
                this.SetDefaultAgencyToDCSYW(executionContext);
                this.SetDCSYWUserFiedlVisibility(executionContext);
                hs_respondingagency.addOnChange(function (e) { return _this.SetRespondingFieldsVisibility(e); });
            };
            AgencyResponse.SetDefaultAgencyToDCSYW = function (executionContext) {
                var formContext = executionContext.getFormContext();
                if (formContext.ui.getFormType() === 1) {
                    var hs_respondingagency_1 = formContext.getAttribute("hs_respondingagency");
                    var hs_respondingagencymember_1 = formContext.getControl("hs_respondingagencymember");
                    var hs_respondingdcsywuserid_1 = formContext.getControl("hs_respondingdcsywuserid");
                    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_key eq 'DCSYW_Organisation_Id')").then(function success(result) {
                        if (result.entities.length > 0) {
                            var agencyLookup = new Array();
                            agencyLookup[0] = new Object();
                            agencyLookup[0].id = result.entities[0].hs_value;
                            agencyLookup[0].name = "Department of Child Safety, Youth and Women";
                            agencyLookup[0].entityType = "account";
                            hs_respondingagency_1.setValue(agencyLookup);
                            hs_respondingagencymember_1.setVisible(false);
                            hs_respondingdcsywuserid_1.setVisible(true);
                            var userSettings = Xrm.Utility.getGlobalContext().userSettings;
                            var currentUserLookup = new Array();
                            currentUserLookup[0] = new Object();
                            currentUserLookup[0].id = userSettings.userId;
                            currentUserLookup[0].name = userSettings.userName;
                            currentUserLookup[0].entityType = "systemuser";
                            hs_respondingdcsywuserid_1.getAttribute().setValue(currentUserLookup);
                        }
                    }, function (error) {
                        console.log(error.message);
                    });
                }
            };
            AgencyResponse.SetRespondingFieldsVisibility = function (e) {
                var formContext = e.getFormContext();
                var hs_respondingagency = formContext.getAttribute("hs_respondingagency");
                var hs_respondingagencymember = formContext.getControl("hs_respondingagencymember");
                var hs_respondingdcsywuserid = formContext.getControl("hs_respondingdcsywuserid");
                if (hs_respondingagency.getValue() && hs_respondingagency.getValue().length != 0) {
                    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_key eq 'DCSYW_Organisation_Id')").then(function success(result) {
                        if (result.entities.length > 0) {
                            if (hs_respondingagency.getValue()[0].id.toLowerCase().replace("{", "").replace("}", "") === result.entities[0].hs_value) {
                                hs_respondingagencymember.setVisible(false);
                                hs_respondingagencymember.getAttribute().setValue(null);
                                hs_respondingdcsywuserid.setVisible(true);
                                var userSettings = Xrm.Utility.getGlobalContext().userSettings;
                                var currentUserLookup = new Array();
                                currentUserLookup[0] = new Object();
                                currentUserLookup[0].id = userSettings.userId;
                                currentUserLookup[0].name = userSettings.userName;
                                currentUserLookup[0].entityType = "systemuser";
                                hs_respondingdcsywuserid.getAttribute().setValue(currentUserLookup);
                            }
                            else {
                                hs_respondingagencymember.setVisible(true);
                                hs_respondingdcsywuserid.setVisible(false);
                                hs_respondingdcsywuserid.getAttribute().setValue(null);
                            }
                        }
                    }, function (error) {
                        console.log(error.message);
                    });
                }
                else {
                    hs_respondingagencymember.setVisible(true);
                    hs_respondingdcsywuserid.setVisible(false);
                    hs_respondingdcsywuserid.getAttribute().setValue(null);
                }
            };
            AgencyResponse.SetDCSYWUserFiedlVisibility = function (executionContext) {
                var formContext = executionContext.getFormContext();
                if (formContext.ui.getFormType() !== 1) {
                    var hs_respondingagencymember = formContext.getControl("hs_respondingagencymember");
                    var hs_respondingdcsywuserid = formContext.getControl("hs_respondingdcsywuserid");
                    if (hs_respondingdcsywuserid.getAttribute().getValue() && hs_respondingdcsywuserid.getAttribute().getValue().length != 0) {
                        hs_respondingagencymember.setVisible(false);
                        hs_respondingdcsywuserid.setVisible(true);
                    }
                    else {
                        hs_respondingagencymember.setVisible(true);
                        hs_respondingdcsywuserid.setVisible(false);
                    }
                }
            };
            return AgencyResponse;
        }());
        SCAN.AgencyResponse = AgencyResponse;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var AgendaItem = (function () {
            function AgendaItem() {
            }
            AgendaItem.OnLoad = function (executionContext) {
                var formContext = executionContext.getFormContext();
                SCAN.Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_team", "hs_meetingsession");
            };
            AgendaItem.OnRecordSelectAttendance = function (executionContext) {
                var formContext = executionContext.getFormContext();
                var currentEntity = formContext.data.entity;
            };
            return AgendaItem;
        }());
        SCAN.AgendaItem = AgendaItem;
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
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
    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_name eq 'PersonSearch_CanvasApp_Id')").then(function success(result) {
        if (result.entities.length > 0) {
            var url = "https://apps.powerapps.com/play/" + result.entities[0].hs_value + "?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&HideNavbar=true";
            Xrm.Navigation.openUrl(url + "&Name=" + Name + "&Address=" + Address + "&Suburb=" + Suburb + "&Postcode=" + PostCode + "&Gender=" + Gender + "&DOB=" + DOB + "&CaseID=" + guid + "&PersonID=" + PersonId);
        }
    }, function (error) {
        console.log(error.message);
    });
}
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
    });
}
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Attendance;
        (function (Attendance) {
            var Main = (function () {
                function Main() {
                }
                Main.OnLoad = function (executionContext) {
                    var formContext = executionContext.getFormContext();
                    Main.HideDeprecatedAttendanceStatusChoices(formContext);
                };
                Main.HideDeprecatedAttendanceStatusChoices = function (formContext) {
                    var hs_statusdetail = formContext.getAttribute("hs_statusdetail");
                    var currentValue = hs_statusdetail.getValue();
                    var optionsToRemove = [
                        717710001,
                        717710003,
                        717710005,
                        717710006,
                        717710007
                    ];
                    hs_statusdetail.controls.forEach(function (ctrl) {
                        optionsToRemove.forEach(function (option) {
                            if (option != currentValue) {
                                ctrl.removeOption(option);
                            }
                        });
                    });
                };
                return Main;
            }());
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
            var QuickCreate = (function () {
                function QuickCreate() {
                }
                QuickCreate.OnLoad = function (executionContext) {
                    var _a, _b, _c, _d;
                    var formContext = executionContext.getFormContext();
                    this.LockAttendanceRoleField(executionContext);
                    (_b = (_a = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_attendancefor")) === null || _a === void 0 ? void 0 : _a.getAttribute()) === null || _b === void 0 ? void 0 : _b.addOnChange(this.SetAttendanceAgency);
                    (_d = (_c = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_person")) === null || _c === void 0 ? void 0 : _c.getAttribute()) === null || _d === void 0 ? void 0 : _d.addOnChange(this.SetAttendanceAgency);
                };
                QuickCreate.LockAttendanceRoleField = function (executionContext) {
                    var _a;
                    var formContext = executionContext.getFormContext();
                    var attendanceRoleControl = formContext === null || formContext === void 0 ? void 0 : formContext.getControl("hs_attendancerole");
                    if (((_a = attendanceRoleControl === null || attendanceRoleControl === void 0 ? void 0 : attendanceRoleControl.getAttribute()) === null || _a === void 0 ? void 0 : _a.getValue()) === 717710006) {
                        attendanceRoleControl.setDisabled(true);
                    }
                };
                QuickCreate.SetAttendanceAgency = function (executionContext) {
                    var formContext = executionContext.getFormContext();
                    var attendanceFor = formContext.getAttribute("hs_attendancefor").getValue();
                    var dcsywid = new Array();
                    dcsywid[0] = new Object();
                    dcsywid[0].id = "{06eede36-785e-ea11-a811-000d3acacf4a}";
                    dcsywid[0].name = "Department of Child Safety, Youth and Women";
                    dcsywid[0].entityType = "account";
                    if (attendanceFor) {
                        formContext.getControl("hs_attendancefor").clearNotification(1001);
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
                                });
                            }
                        }
                    }
                    else {
                        formContext.getControl("hs_attendancefor").setNotification("Attendance For Can't be Null", 1001);
                    }
                };
                QuickCreate.OpenQuickCreateForm = function (primaryControl, selectedControl, primaryEntityTypeName, firstPrimaryItemId) {
                    var formContext = primaryControl;
                    var subGridName = selectedControl.getName();
                    var entityFormOptions = {};
                    entityFormOptions["entityName"] = "hs_attendance";
                    entityFormOptions["useQuickCreateForm"] = true;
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
                    Xrm.Navigation.openForm(entityFormOptions, formParameters).then(function (success) {
                        console.log(success);
                    }, function (error) {
                        console.log(error);
                    });
                };
                return QuickCreate;
            }());
            Attendance.QuickCreate = QuickCreate;
        })(Attendance = SCAN.Attendance || (SCAN.Attendance = {}));
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Outcome;
        (function (Outcome) {
            var Main = (function () {
                function Main() {
                }
                Main.OnLoad = function (executionContext) {
                    var formContext = executionContext.getFormContext();
                    SCAN.Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_scanteam", "hs_reviewmeeting");
                };
                return Main;
            }());
            Outcome.Main = Main;
        })(Outcome = SCAN.Outcome || (SCAN.Outcome = {}));
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Outcome;
        (function (Outcome) {
            var QuickCreate = (function () {
                function QuickCreate() {
                }
                QuickCreate.OnLoad = function (executionContext) {
                    var formContext = executionContext.getFormContext();
                    var hs_outcomename = formContext.getControl("hs_name");
                    hs_outcomename.setVisible(false);
                    SCAN.Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_scanteam", "hs_reviewmeeting");
                };
                return QuickCreate;
            }());
            Outcome.QuickCreate = QuickCreate;
        })(Outcome = SCAN.Outcome || (SCAN.Outcome = {}));
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
var Unify;
(function (Unify) {
    var SCAN;
    (function (SCAN) {
        var Common;
        (function (Common) {
            var FilterMeetingSessionByTeam = (function () {
                function FilterMeetingSessionByTeam(formContext, scanTeamAttributeName, meetingSessionControlName) {
                    var _this = this;
                    this.formContext = formContext;
                    this.scanTeamAttribute = this.formContext.getAttribute(scanTeamAttributeName);
                    this.meetingSessionControl = this.formContext.getControl(meetingSessionControlName);
                    this.meetingSessionControl.addPreSearch(function (e) { return _this.FilterMeetingSessionsBySelectedTeam(e); });
                    this.scanTeamAttribute.addOnChange(function (e) { return _this.FilterMeetingSessionsBySelectedTeam(e); });
                }
                FilterMeetingSessionByTeam.prototype.FilterMeetingSessionsBySelectedTeam = function (e) {
                    this.meetingSessionControl.removePreSearch(this.FilterMeetingSessionsBySelectedTeam);
                    if (this.scanTeamAttribute.getValue() && this.scanTeamAttribute.getValue().length != 0) {
                        var teamid = this.scanTeamAttribute.getValue()[0].id.replace("{", "").replace("}", "");
                        var filter = "<filter type=\"and\">\n                        <condition attribute=\"hs_team\" operator=\"eq\" value=\"".concat(teamid, "\" />\n                     </filter>");
                        this.meetingSessionControl.addCustomFilter(filter);
                    }
                };
                FilterMeetingSessionByTeam.Initialise = function (formContext, scanTeamAttributeName, meetingSessionControlName) {
                    new FilterMeetingSessionByTeam(formContext, scanTeamAttributeName, meetingSessionControlName);
                };
                return FilterMeetingSessionByTeam;
            }());
            Common.FilterMeetingSessionByTeam = FilterMeetingSessionByTeam;
        })(Common = SCAN.Common || (SCAN.Common = {}));
    })(SCAN = Unify.SCAN || (Unify.SCAN = {}));
})(Unify || (Unify = {}));
//# sourceMappingURL=hs_scan.js.map