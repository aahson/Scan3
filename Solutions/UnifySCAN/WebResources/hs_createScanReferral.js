var personDetails;
var createdEntityName;
var createdEntityId;

// todo: re factor as call back be part of the SCAN namespace
function CreateScanReferral(parentCtrl) {
    var personId = parentCtrl.getAttribute("hs_personid").getValue();
    if (!personId) { alert("Person Id is empty or blank.") };
    GetPersonDetails(personId, "hs_s159nrequest");
}

function GetPersonDetails(personId, entityName) {
    var parameters = {};
    parameters.PersonId = personId;
    parent.Xrm.Utility.showProgressIndicator("Loading...");
    var req = new XMLHttpRequest();
    req.open("POST", parent.Xrm.Page.context.getClientUrl() + "/api/data/v9.1/hs_PersonSearchById", true);
    req.setRequestHeader("OData-MaxVersion", "4.0");
    req.setRequestHeader("OData-Version", "4.0");
    req.setRequestHeader("Accept", "application/json");
    req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
    req.onreadystatechange = function () {
        if (this.readyState === 4) {
            req.onreadystatechange = null;
            if (this.status === 200) {
                var results = JSON.parse(this.response);
                personDetails = JSON.parse(results.Response);
                AddPersonDetails(personDetails, entityName);
            } else {
                parent.Xrm.Utility.alertDialog(this.statusText);
            }
        }
    };
    req.send(JSON.stringify(parameters));
}


function AddPersonDetails(personDetails, entityName) {
    if (personDetails) {
        var json;
        var parameters = {};
        parameters.persondetails = JSON.stringify(personDetails);
        parameters.actionParams = "";

        // - call another action
        var req = new XMLHttpRequest();
        req.open("POST", parent.Xrm.Page.context.getClientUrl() + "/api/data/v9.1/hs_AddPersonDetailsToUnify", true);
        req.setRequestHeader("OData-MaxVersion", "4.0");
        req.setRequestHeader("OData-Version", "4.0");
        req.setRequestHeader("Accept", "application/json");
        req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        req.onreadystatechange = function () {
            if (this.readyState === 4) {

                req.onreadystatechange = null;
                if (this.status === 200) {
                    var results = JSON.parse(this.response);
                    json = results.response;
                    sessionStorage["jsonData"] = json;
                    parent.Xrm.Utility.closeProgressIndicator();
                    //call Multiselect HTML

                    //Create Intake

                    var entity = {};

                    Xrm.WebApi.online.createRecord(entityName, entity).then(
                        function success(result) {
                            var newEntityId = result.id;
                            createdEntityId = newEntityId;
                            createdEntityName = entityName;
                            sessionStorage["recId"] = newEntityId;
                            sessionStorage["entityName"] = entityName;
                            sessionStorage["personDetails"] = JSON.stringify(personDetails);
var parameters = {};
parameters["formid"] = '7f468b03-a96e-ea11-a811-000d3acacf4a';
                            parent.Xrm.Utility.openEntityForm('incident', null, parameters);

                            // setTimeout(releventpopup(), 1000);
                        },
                        function (error) {
                            parent.Xrm.Utility.alertDialog(error.message);
                        }
                    );

                } else {
                    parent.Xrm.Utility.closeProgressIndicator();
                    parent.Xrm.Utility.alertDialog("Error occured. Please contact system admin" + this.statusText);

                }
            }
            parent.Xrm.Utility.closeProgressIndicator();
        };
        req.send(JSON.stringify(parameters));

    }
}


function releventpopup() {
    openHtml("hs_multiselectpeoplehhtml");
}

function openHtml(url) {
    var qs = "param1=1";
    var pageInput = {
        pageType: "webresource",
        webresourceName: url,
        data: encodeURIComponent(qs)
    };
    var navigationOptions = {
        target: 2, // 2 is for opening the page as a dialog.
        width: 1000, // default is px. can be specified in % as well.
        height: 700, // default is px. can be specified in % as well.
        position: 1 // Specify 1 to open the dialog in center; 2 to open the dialog on the side. Default is 1 (center).
    };
    parent.Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
        function success() {
            if (createdEntityId && createdEntityName)
                parent.Xrm.Utility.openEntityForm(createdEntityName, createdEntityId);
        },
        function error(e) {
            // Handle errors
        }
    );
}

