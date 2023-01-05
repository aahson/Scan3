namespace Unify.SCAN.Attendance {
    /** Used on the quick create form for Attendance table */
    export class QuickCreate {
        public static OnLoad(executionContext) {
            var formContext = executionContext.getFormContext();
            this.LockAttendanceRoleField(executionContext);
            formContext?.getControl("hs_attendancefor")?.getAttribute()?.addOnChange(this.SetAttendanceAgency);
            formContext?.getControl("hs_person")?.getAttribute()?.addOnChange(this.SetAttendanceAgency);
        }
        private static LockAttendanceRoleField(executionContext) {
            var formContext = executionContext.getFormContext();
            var attendanceRoleControl = formContext?.getControl("hs_attendancerole");
            if (attendanceRoleControl?.getAttribute()?.getValue() === 717710006) {
                attendanceRoleControl.setDisabled(true);
            }
        }
        private static SetAttendanceAgency(executionContext) {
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
                        var fetchXml = "?fetchXml=<fetch version = '1.0' output-format='xml-platform' mapping = 'logical' distinct = 'false' > "+
                            "<entity name='contact'>" +
                            "<attribute name='contactid' />" +
                            "<attribute name='parentcustomerid' />" +
                            "<filter type='and'>" +
                            "<condition attribute='contactid' operator='eq' value='" + invitedStakeholder[0].id+"' />" +
                            "</filter>" +
                            "</entity>" +
                            "</fetch>"
                        Xrm.WebApi.retrieveMultipleRecords("contact", fetchXml).then(
                            function success(result) {
                                var agency = new Array();
                                agency[0] = new Object();
                                agency[0].id = result.entities[0]._parentcustomerid_value;
                                agency[0].name = result.entities[0]["_parentcustomerid_value@OData.Community.Display.V1.FormattedValue"];
                                agency[0].entityType = "account";
                                formContext.getAttribute("hs_agency").setValue(agency);
                            },
                            function (error) {
                                console.log(error.message);
                                // handle error conditions
                            }
                        );                        
                    }
                }
            }
            else {
                formContext.getControl("hs_attendancefor").setNotification("Attendance For Can't be Null", 1001);
            }
        }

        private static OpenQuickCreateForm(primaryControl, selectedControl, primaryEntityTypeName,firstPrimaryItemId) {
            var formContext = primaryControl;

            /* #56984
             * 
             * In case the parent record is inactive, show error and block Quick Create form from opening
             * 
             */

            if (formContext.getAttribute("statecode").getValue() == 1) {

                var alertStrings = {
                    confirmButtonLabel: "Ok",
                    text: "Can not create attendance for inactive records.",
                    title: "Error"
                };
                var alertOptions = { height: 120, width: 260 };
                Xrm.Navigation.openAlertDialog(alertStrings, alertOptions).then(function (success) {
                    console.log("Warning presented to user.");
                }, function (error) {
                    console.log("Parent record is inactive");
                });
                return false;
            }
            var subGridName = selectedControl.getName();
            var entityFormOptions = {};
            entityFormOptions["entityName"] = "hs_attendance";
            entityFormOptions["useQuickCreateForm"] = true;

            // Set default values
            var formParameters = {};

            if (subGridName === "subgrid_invited_stakeholders" || subGridName ==="subgrid_contributing_stakeholders"){
                formParameters["hs_attendancerole"] = 717710006;
            }
            if (primaryEntityTypeName === "incident") {
                formParameters["hs_incident"] = firstPrimaryItemId;
                formParameters["hs_incidenttype"] = primaryEntityTypeName;
            } else if (primaryEntityTypeName === "hs_agendaitem") {
                formParameters["hs_agendaitem"] = firstPrimaryItemId;
                formParameters["hs_agendaitemtype"] = primaryEntityTypeName;
            } else if (primaryEntityTypeName === "hs_informationrecord") {
                formParameters["hs_informationform"] = firstPrimaryItemId;
                formParameters["hs_informationformtype"] = primaryEntityTypeName;
            }
            // Open the form.
            Xrm.Navigation.openForm(entityFormOptions, formParameters).then(
                function (success) {
                    console.log(success);
                },
                function (error) {

                    Unify.SCAN.Common.Helpers.OpenAlertDialog("Error", error.message + "\n\n\n" + error.raw);

                });
        }
       
    }
}