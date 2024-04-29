namespace Unify.SCAN.Common.Helpers {
    export function OpenAlertDialog(title: string, message: string, confirmButtonLabel: string = "Okay", callBack: Function = function noOp() { }) {
        var alertStrings = { confirmButtonLabel: confirmButtonLabel, text: message, title: title };
        var alertOptions = { width: 640, height: 480, };
        Xrm.Navigation.openAlertDialog(alertStrings, alertOptions).then(
            function (success) {
                callBack();
            },
            function (error) {
                console.log(error.message);
            }
        );
    }

    export function CurrentUserHasRole(roleName: string): boolean {
        let hasRole = false;
        let roles = Xrm.Utility.getGlobalContext().userSettings.roles;
        roles.forEach(x => {
            if (x.name === roleName) {
                hasRole = true;
                return;
            }
        });
        return hasRole;
    }

        //US 131868, 132653, 132655 - Check the Team Type value of the Team record for the logged in user
        //Only users belongs to the Teams where "Team Type = SCAN Team" will consider as Admin/Coordicator
    export function isUserBelongsToSCANTeam() {

        var currentUserId = Xrm.Utility.getGlobalContext().userSettings.userId;
        currentUserId = currentUserId.replace("{", "").replace("}", "");
        var isScanTeam = false;

        var req = new XMLHttpRequest();
        req.open("GET", Xrm.Utility.getGlobalContext().getClientUrl() + "/api/data/v9.2/systemusers(" + currentUserId + ")?$expand=teammembership_association($select=name,_hs_teamtype_value)", false);
        req.setRequestHeader("OData-MaxVersion", "4.0");
        req.setRequestHeader("OData-Version", "4.0");
        req.setRequestHeader("Accept", "application/json");
        req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        req.setRequestHeader("Prefer", "odata.include-annotations=\"*\"");
        req.onreadystatechange = function () {
            if (this.readyState === 4) {
                req.onreadystatechange = null;
                if (this.status === 200) {
                    var results = JSON.parse(this.response);
                    for (var i = 0; i < results.teammembership_association.length; i++) {
                        var teamName = results.teammembership_association[i]["name"];
                        var teamType = results.teammembership_association[i]["_hs_teamtype_value@OData.Community.Display.V1.FormattedValue"];

                        if (teamType == "SCAN Team") {
                            isScanTeam = true;

                        }

                    }
                    return isScanTeam;
                }
            }

        };
        req.send();
        return isScanTeam;
    }

    //Bug 164081 - Check user is belonged to a SCAN Coordinator team or STL team
    export function isUserSCANCoordinatorOrSTL() {

        var currentUserId = Xrm.Utility.getGlobalContext().userSettings.userId;
        currentUserId = currentUserId.replace("{", "").replace("}", "");
        var isCoorOrSTL = false;

        var req = new XMLHttpRequest();
        req.open("GET", Xrm.Utility.getGlobalContext().getClientUrl() + "/api/data/v9.2/systemusers(" + currentUserId + ")?$expand=teammembership_association($select=name,_hs_teamtype_value)", false);
        req.setRequestHeader("OData-MaxVersion", "4.0");
        req.setRequestHeader("OData-Version", "4.0");
        req.setRequestHeader("Accept", "application/json");
        req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        req.setRequestHeader("Prefer", "odata.include-annotations=\"*\"");
        req.onreadystatechange = function () {
            if (this.readyState === 4) {
                req.onreadystatechange = null;
                if (this.status === 200) {
                    var results = JSON.parse(this.response);
                    var teamResults = results.teammembership_association.length;
                    for (var tm of teamResults) {
                        var teamType = tm.teammembership_association["_hs_teamtype_value@OData.Community.Display.V1.FormattedValue"];

                        if (teamType == "SCAN Team" || teamType == "Approval Team") {
                            isCoorOrSTL = true;

                        }

                    }
                    return isCoorOrSTL;
                }
            }

        };
        req.send();
        return isCoorOrSTL;
    }
}

