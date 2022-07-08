//Person Search Power Apps
export function openPowerApps(primaryControl) {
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
    
    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_name eq 'PersonSearch_CanvasApp_Id')").then(
        function success(result) {
            if (result.entities.length > 0) {
                var url = "https://apps.powerapps.com/play/" + result.entities[0].hs_value + "?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&HideNavbar=true";
                Xrm.Navigation.openUrl(url + "&Name=" + Name + "&Address=" + Address + "&Suburb=" + Suburb + "&Postcode=" + PostCode + "&Gender=" + Gender + "&DOB=" + DOB + "&CaseID=" + guid + "&PersonID=" + PersonId);
            }
        },
        function (error) {
            console.log(error.message);
            // handle error conditions
        }
    );
    
}

//Case Details Power Apps
export function openCaseDetailsPowerApps(primaryControl) {
    var formContext = primaryControl;
    var PersonID = (formContext.getAttribute("hs_personid") != null) ? formContext.getAttribute("hs_personid").getValue() : null;
    var IsDuplicatePerson = (formContext.getAttribute("hs_isduplicateperson") != null) ? formContext.getAttribute("hs_isduplicateperson").getValue() : null;
    var MasterPersonId = (formContext.getAttribute("hs_masterpersonid") != null) ? formContext.getAttribute("hs_masterpersonid").getValue() : null;
    
    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_name eq 'CaseDetails_CanvasApp_Id')").then(
        function success(result) {
            if (result.entities.length > 0) {                
                var url = "https://apps.powerapps.com/play/" + result.entities[0].hs_value + "?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&HideNavbar=true";
                Xrm.Navigation.openUrl(url + "&PersonID=" + PersonID + "&IsDuplicatePerson=" + IsDuplicatePerson + "&MasterPersonId=" + MasterPersonId);
            }
        },
        function (error) {
            console.log(error.message);
            // handle error conditions
        }
    );
    
}