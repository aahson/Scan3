// Person Search Power Apps
export function openPowerApps(primaryControl) {
    const formContext = primaryControl;

    const name = (formContext.getAttribute("hs_subjectfullname") != null) ? formContext.getAttribute("hs_subjectfullname").getValue() : null;

    const address = (formContext.getAttribute("hs_streetaddress") != null) ? formContext.getAttribute("hs_streetaddress").getValue() : null;
    const suburb = (formContext.getAttribute("hs_suburbtown") != null) ? formContext.getAttribute("hs_suburbtown").getValue() : null;
    const postcode = (formContext.getAttribute("hs_postcodetext") != null) ? formContext.getAttribute("hs_postcodetext").getValue() : null;
    const gender = (formContext.getAttribute("hs_genderreference").getValue() != null) ? formContext.getAttribute("hs_genderreference").getValue()[0].name : null;
    const dateOfBirth = (formContext.getAttribute("hs_birthdate") != null) ? formContext.getAttribute("hs_birthdate").getValue() : null;
    const personId = (formContext.getAttribute("hs_personid") != null) ? formContext.getAttribute("hs_personid").getValue() : null;
    const CRMID = formContext.data.entity.getId();
    const guid = CRMID.substr(1, 36);

    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_name eq 'PersonSearch_CanvasApp_Id')").then(
        function success(result) {
            if (result.entities.length > 0) {
                const url = "https://apps.powerapps.com/play/" + result.entities[0].hs_value + "?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&HideNavbar=true";
                Xrm.Navigation.openUrl(url + "&Name=" + name + "&Address=" + address + "&Suburb=" + suburb + "&Postcode=" + postcode + "&Gender=" + gender + "&DOB=" + dateOfBirth + "&CaseID=" + guid + "&PersonID=" + personId);
            }
        },
        function(error) {
            console.log(error.message);
            // handle error conditions
        }
    );
}

// Case Details Power Apps
export function openCaseDetailsPowerApps(primaryControl) {
    const formContext = primaryControl;
    const personID = (formContext.getAttribute("hs_personid") != null) ? formContext.getAttribute("hs_personid").getValue() : null;
    const isDuplicatePerson = (formContext.getAttribute("hs_isduplicateperson") != null) ? formContext.getAttribute("hs_isduplicateperson").getValue() : null;
    const masterPersonId = (formContext.getAttribute("hs_masterpersonid") != null) ? formContext.getAttribute("hs_masterpersonid").getValue() : null;

    Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_name eq 'CaseDetails_CanvasApp_Id')").then(
        function success(result) {
            if (result.entities.length > 0) {
                const url = "https://apps.powerapps.com/play/" + result.entities[0].hs_value + "?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&HideNavbar=true";
                Xrm.Navigation.openUrl(url + "&PersonID=" + personID + "&IsDuplicatePerson=" + isDuplicatePerson + "&MasterPersonId=" + masterPersonId);
            }
        },
        function(error) {
            console.log(error.message);
            // handle error conditions
        }
    );
}
