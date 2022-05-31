$(document).ready(function () {
    debugger;
    //$('#hs_group').val('717710001');
    $("#hs_type option[value='3']").hide();
    $("#hs_type option[value='5']").hide();
    $("#hs_reason option[value='3']").hide();
    
    HideFieldsOnLoad();

    $("#hs_type").change(onTypeChange);

    $("#hs_careservicenameorg").change(retreiveAccount);

    $("#hs_reasons").change(MakeRationalemandatory);

    $("#InsertButton").click(function () {
        debugger;
        Page_Validators = [];
        MandatoryDates();
        MakeRationalemandatory();
        var careId = returnCareOrCareServiceId();
        $("#hs_carerorcareserviceid").val(careId);
    });

    function HideFieldsOnLoad() {
        $('#hs_careservicenamelookup').closest('td').hide();
        $('#hs_startdate_datepicker_description').closest('td').hide();
        $('#hs_enddate_datepicker_description').closest('td').hide();
        $('#hs_estimatedenddate').closest('td').hide();
        $('#hs_reason').closest('td').hide();
        $('#hs_willthisbedbevacantonaregularbasis').closest('td').hide();
        $('#hs_bedvacancytypereason').closest('td').hide();
        $('#hs_firstname').closest('td').hide();
        $('#hs_lastname').closest('td').hide();
        $('#hs_cypname').closest('td').hide();
        $('#hs_careservicenamelookup').closest('td').hide();
        $('#hs_reunificationdate').closest('td').hide();
        $('#hs_carerorcareserviceid').closest('td').hide();
        $('#hs_emailid').closest('td').hide();
        $('#hs_carerorcareservice').closest('td').hide();
        $('#hs_startdate').closest('td').hide();
        $('#hs_enddate').closest('td').hide();
        $('#hs_isthisan').closest('td').hide();
        $('#hs_rationale').closest('td').hide();
        $('#hs_reasons').closest('td').hide();

        $('#hs_anticipatedreleasedate').closest('td').hide();
        $('#hs_dcsywauthorisationdate').closest('td').hide();
        $('#hs_dcsywauthorisationprovidedbytext').closest('td').hide();
        $('#hs_firstname').closest('td').hide();
        $('#hs_lastname').closest('td').hide();

        $('#hs_careservicenameorg').closest('td').hide();

        $('#hs_selectavailability').closest('td').hide();
        $('#hs_reoccurrence').closest('td').hide();

        //Hided "Select days" section
        $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();
    }

    function onTypeChange() {
        debugger;
        try {

            if ($('#hs_type').val() == "1") {

                //$('#hs_careservicenamelookup').closest('td').show();
                $('#hs_careservicenameorg').closest('td').show();
                $('#hs_startdate').closest('td').show();
                $('#hs_enddate').closest('td').show();
                $('#hs_estimatedenddate').closest('td').show();
                $('#hs_reason').closest('td').show();
                $('#hs_willthisbedbevacantonaregularbasis').closest('td').hide();
                $('#hs_bedvacancytypereason').closest('td').hide();
                $('#hs_reasons').closest('td').hide();
                $('#hs_firstname').closest('td').hide();
                $('#hs_lastname').closest('td').hide();
                $('#hs_cypname').closest('td').hide();
                $('#hs_reunificationdate').closest('td').hide();
                $('#hs_carerorcareserviceid').closest('td').hide();
                $('#hs_carerorcareservice').closest('td').hide();
                $('#hs_emailid').closest('td').hide();
                $('#hs_isthisan').closest('td').hide();
                $('#hs_rationale').closest('td').hide();
                $('#hs_anticipatedreleasedate').closest('td').hide();
                $('#hs_dcsywauthorisationdate').closest('td').hide();
                $('#hs_dcsywauthorisationprovidedbytext').closest('td').hide();

                $('#hs_selectavailability').closest('td').hide();
                $('#hs_reoccurrence').closest('td').hide();
                $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();

                $("#hs_reason").change(onBedUnavailReasonChange);

                Page_Validators = [];
                MandatoryDates();
                MakeRationalemandatory();
            }
            else if ($('#hs_type').val() == "2") {

                // $('#hs_careservicenamelookup').closest('td').show();
                $('#hs_careservicenameorg').closest('td').show();
                $('#hs_selectavailability').closest('td').show();
                $('#hs_startdate').closest('td').hide();
                $('#hs_enddate').closest('td').hide();
                $('#hs_willthisbedbevacantonaregularbasis').closest('td').hide();
                $('#hs_bedvacancytypereason').closest('td').hide();
                $('#hs_reasons').closest('td').hide();
                $('#hs_estimatedenddate').closest('td').hide();
                $('#hs_reason').closest('td').hide();
                $('#hs_firstname').closest('td').hide();
                $('#hs_lastname').closest('td').hide();
                $('#hs_cypname').closest('td').hide();
                $('#hs_reunificationdate').closest('td').hide();
                $('#hs_carerorcareserviceid').closest('td').hide();
                $('#hs_carerorcareservice').closest('td').hide();
                $('#hs_emailid').closest('td').hide();
                $('#hs_isthisan').closest('td').hide();
                $('#hs_rationale').closest('td').hide();
                $('#hs_anticipatedreleasedate').closest('td').hide();
                $('#hs_dcsywauthorisationdate').closest('td').hide();
                $('#hs_dcsywauthorisationprovidedbytext').closest('td').hide();

                Page_Validators = [];
                MandatoryDates();
                MakeRationalemandatory();

                $("#hs_selectavailability").change(onSelectavailabilityChange);
            }
            else if ($('#hs_type').val() == "3") {
                $('#hs_cypname').closest('td').show();
                //$('#hs_carerorcareservice').closest('td').show();
                $('#hs_careservicenameorg').closest('td').show();
                $('#hs_carerorcareserviceid').closest('td').show();
                $('#hs_reunificationdate').closest('td').show();
                $('#hs_bedvacancytypereason').val('1');
                $('#hs_careservicenamelookup').closest('td').hide();
                $('#hs_startdate_datepicker_description').closest('td').hide();
                $('#hs_enddate_datepicker_description').closest('td').hide();
                $('#hs_estimatedenddate').closest('td').hide();
                $('#hs_reason').closest('td').hide();
                $('#hs_willthisbedbevacantonaregularbasis').closest('td').hide();
                $('#hs_bedvacancytypereason').closest('td').hide();
                $('#hs_reasons').closest('td').hide();
                $('#hs_firstname').closest('td').hide();
                $('#hs_lastname').closest('td').hide();
                $('#hs_emailid').closest('td').hide();
                $('#hs_startdate').closest('td').hide();
                $('#hs_enddate').closest('td').hide();
                $('#hs_isthisan').closest('td').hide();
                $('#hs_rationale').closest('td').hide();
                $('#hs_anticipatedreleasedate').closest('td').hide();
                $('#hs_dcsywauthorisationdate').closest('td').hide();
                $('#hs_dcsywauthorisationprovidedbytext').closest('td').hide();

                $('#hs_selectavailability').closest('td').hide();
                $('#hs_reoccurrence').closest('td').hide();
                $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();

                Page_Validators = [];
                MandatoryDates();
                MakeRationalemandatory();

            }
            else if ($('#hs_type').val() == "4") {

                // $('#hs_careservicenamelookup').closest('td').show();
                $('#hs_careservicenameorg').closest('td').show();
                $('#hs_startdate').closest('td').show();
                $('#hs_enddate').closest('td').show();
                $('#hs_rationale').closest('td').show();
                $('#hs_reasons').closest('td').show();
                $('#hs_carerorcareserviceid').closest('td').show();
                $('#hs_estimatedenddate').closest('td').show();
                $('#hs_reason').closest('td').hide();
                $('#hs_willthisbedbevacantonaregularbasis').closest('td').hide();
                $('#hs_bedvacancytypereason').closest('td').hide();
                $('#hs_firstname').closest('td').hide();
                $('#hs_lastname').closest('td').hide();
                $('#hs_cypname').closest('td').hide();
                $('#hs_reunificationdate').closest('td').hide();
                $('#hs_carerorcareservice').closest('td').hide();
                $('#hs_emailid').closest('td').hide();
                $('#hs_isthisan').closest('td').hide();
                $('#hs_anticipatedreleasedate').closest('td').hide();
                $('#hs_dcsywauthorisationdate').closest('td').hide();
                $('#hs_dcsywauthorisationprovidedbytext').closest('td').hide();

                $('#hs_selectavailability').closest('td').hide();
                $('#hs_reoccurrence').closest('td').hide();
                $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();

                Page_Validators = [];
                MandatoryDates();
                MakeRationalemandatory();
            }

            else if ($('#hs_type').val() == "5") {
                $('#hs_anticipatedreleasedate').closest('td').show();
                $('#hs_dcsywauthorisationdate').closest('td').show();
                $('#hs_dcsywauthorisationprovidedbytext').closest('td').show();
                $('#hs_cypname').closest('td').show();
                // $('#hs_careservicenamelookup').closest('td').show();
                $('#hs_careservicenameorg').closest('td').show();
                $('#hs_carerorcareserviceid').closest('td').show();
                $('#hs_startdate').closest('td').hide();
                $('#hs_enddate').closest('td').hide();
                $('#hs_estimatedenddate').closest('td').hide();
                $('#hs_reason').closest('td').hide();
                $('#hs_willthisbedbevacantonaregularbasis').closest('td').hide();
                $('#hs_bedvacancytypereason').closest('td').hide();
                $('#hs_reasons').closest('td').hide();
                $('#hs_firstname').closest('td').hide();
                $('#hs_lastname').closest('td').hide();
                $('#hs_reunificationdate').closest('td').hide();
                $('#hs_carerorcareservice').closest('td').hide();
                $('#hs_emailid').closest('td').hide();
                $('#hs_isthisan').closest('td').hide();
                $('#hs_rationale').closest('td').hide();

                $('#hs_selectavailability').closest('td').hide();
                $('#hs_reoccurrence').closest('td').hide();
                $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();

                Page_Validators = [];
                MandatoryDates();
                MakeRationalemandatory();
            }

            else {
                // $('#hs_careservicenamelookup').closest('td').hide();
                $('#hs_careservicenameorg').closest('td').hide();
                $('#hs_startdate_datepicker_description').closest('td').hide();
                $('#hs_enddate_datepicker_description').closest('td').hide();
                $('#hs_estimatedenddate').closest('td').hide();
                $('#hs_reason').closest('td').hide();
                $('#hs_willthisbedbevacantonaregularbasis').closest('td').hide();
                $('#hs_bedvacancytypereason').closest('td').hide();
                $('#hs_firstname').closest('td').hide();
                $('#hs_lastname').closest('td').hide();
                $('#hs_cypname').closest('td').hide();
                $('#hs_careservicenamelookup').closest('td').hide();
                $('#hs_reunificationdate').closest('td').hide();
                $('#hs_carerorcareserviceid').closest('td').hide();
                $('#hs_carerorcareservice').closest('td').hide();
                $('#hs_emailid').closest('td').hide();
                $('#hs_startdate').closest('td').hide();
                $('#hs_enddate').closest('td').hide();
                $('#hs_isthisan').closest('td').hide();
                $('#hs_rationale').closest('td').hide();
                $('#hs_anticipatedreleasedate').closest('td').hide();
                $('#hs_dcsywauthorisationdate').closest('td').hide();
                $('#hs_dcsywauthorisationprovidedbytext').closest('td').hide();

                $('#hs_selectavailability').closest('td').hide();
                $('#hs_reoccurrence').closest('td').hide();
                $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();

                Page_Validators = [];
                MandatoryDates();
                MakeRationalemandatory();
            }
        }
        catch (error) {
            errorHandler(error);
        }
    }

    function MandatoryDates() {
        debugger;
        var type = $('#hs_type').val();
        if (type == 1 || type == 2 || type == 4) {
            MakeRequired('hs_startdate');
            MakeRequired('hs_enddate');
        }
        else {
            MakeNotRequired('hs_startdate');
            MakeNotRequired('hs_enddate');
        }
    }

    function MandatoryStartDate() {
        debugger;
        var type = $('#hs_type').val();
        if (type == 1 || type == 2 || type == 4) {
            MakeRequired('hs_startdate');
        }
        else {
            MakeNotRequired('hs_startdate');
        }
    }

    function MandatoryEndDate() {
        debugger;
        var type = $('#hs_type').val();
        if (type == 1 || type == 2 || type == 4) {
            MakeRequired('hs_enddate');
        }
        else {
            MakeNotRequired('hs_enddate');
        }
    }


    function MakeRationalemandatory() {
        debugger;
        var type = $('#hs_type').val();
        var reason = $('#hs_reasons').val();
        if (reason == 5 && type == 4) {
            MakeRequired('hs_rationale');
            }
            else {
            MakeNotRequired('hs_rationale');
            }
            }

            function onBedUnavailReasonChange() {

            if ($('#hs_reason').val() == "3") {
            $('#hs_cypname').closest('td').show();
            //$('#hs_firstname').closest('td').show();
            //$('#hs_lastname').closest('td').show();
            }
            else {
            $('#hs_cypname').closest('td').hide();
            // $('#hs_firstname').closest('td').hide();
            // $('#hs_lastname').closest('td').hide();
            }
            }



            function onSelectavailabilityChange() {

            if ($('#hs_selectavailability').val() == "1") {
            $('#hs_bedvacancytypereason').val('1');
            $('#hs_startdate').closest('td').show();
            $('#hs_enddate').closest('td').show();
            $('#hs_bedvacancytypereason').closest('td').show();
            $('#hs_reoccurrence').closest('td').hide();
            $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();
            }

            else if ($('#hs_selectavailability').val() == "2") {
            $('#hs_bedvacancytypereason').val('');
            $('#hs_startdate').closest('td').show();
            $('#hs_enddate').closest('td').show();
            $('#hs_reoccurrence').closest('td').show();
            $('table[data-name="sec_Selectdays"]').closest('fieldset').show();
            $('#hs_bedvacancytypereason').closest('td').hide();
            }

            else {
            $('#hs_bedvacancytypereason').val('');
            $('#hs_startdate').closest('td').hide();
            $('#hs_enddate').closest('td').hide();
            $('#hs_reoccurrence').closest('td').hide();
            $('table[data-name="sec_Selectdays"]').closest('fieldset').hide();
            $('#hs_bedvacancytypereason').closest('td').hide();
            }
            }

            function onCarerNmaechange() {

            debugger;
            //var ContactId = $('#hs_careservicenamelookup').val();
            var ContactId = $('#hs_careservicenameorg').val();
            var filteroption = "accountid eq guid'" + ContactId + "'";
            var odataUri = window.location.href + "/_odata/OrganisationSet";
            odataUri += "?$filter=" + encodeURIComponent(filteroption);
            var care = $('#hs_careservicenameorg').val();
            $.ajax({
            type: 'GET',
            contentType: 'application/json; charset=utf-8',
            datatype: 'json',
            url: odataUri,
            beforeSend: function (XMLHttpRequest) {
            XMLHttpRequest.setRequestHeader('Accept', 'application/json');
            },
            success: function (data, textStatus, xhr) {
            // var ContactName = data.value[0].hs_carerId.Name;
            // $("#hs_carerorcareserviceid").val(ContactName.Value);
            },
            error: function (xhr, textStatus, errorThrown) {
            alert(textStatus + ' ' + errorThrown);
            }
            });

            }


            function returnCareOrCareServiceId() {

            var careId = "";
            var orgName = $("#hs_careservicenameorg_name").val();
            debugger;
            if (orgName == "") {
            return;
            }
            var response;
            var registerUrl = "https://prod-14.australiasoutheast.logic.azure.com:443/workflows/77b0cf410aaf48aab3a754ebf58d61ba/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=DGP-aDGX3ctJgw62aEWVOiu99XisI4mspBYFPVPPeVI";

            $.ajax({
            url: registerUrl,
            type: 'POST',
            dataType: 'json',
            contentType: 'application/json',
            })
            .done(function (availabilityRespObj) {

            response = availabilityRespObj;
            response = response.filter(x => x.name == orgName);

                if (response.length > 0) {

            careId = response[0].hs_carerid;

            }

            })
            .fail(function (xhr, ajaxOptions, thrownError) {
            alert(xhr.status);
            alert(xhr.responseText);
            });

            return careId;
            }

            function retreiveAccount() {
            var orgName = $("#hs_careservicenameorg_name").val();
            debugger;
            if (orgName == "") {
            return;
            }
            var response;
            var registerUrl = "https://prod-14.australiasoutheast.logic.azure.com:443/workflows/77b0cf410aaf48aab3a754ebf58d61ba/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=DGP-aDGX3ctJgw62aEWVOiu99XisI4mspBYFPVPPeVI";

            $.ajax({
            url: registerUrl,
            type: 'POST',
            dataType: 'json',
            contentType: 'application/json',
            })
            .done(function (availabilityRespObj) {

            response = availabilityRespObj;
            response = response.filter(x => x.name == orgName);

                if (response.length > 0) {

                    //  $("#hs_fostercarerid").val(response[0].hs_carerid);
                    $("#hs_carerorcareserviceid").val(response[0].hs_carerid);

                }

            })
            .fail(function (xhr, ajaxOptions, thrownError) {
                alert(xhr.status);
                alert(xhr.responseText);
            });


    }
    //function returnCareOrCareServiceId() {
    //    debugger;
    //    var careId = "";
    //    var oDataUrl = "/_odata/OrganisationSet";

    //    var orgName = $("#hs_careservicenameorg_name").val();

    //    if (orgName == "") {
    //        return;
    //    }

    //    var response = getResponse(oDataUrl);


    //    response = response.filter(x => x.name == orgName);

    //    if (response.length > 0) {

    //        careId = response[0].hs_carerid;
    //    }

    //    return careId;

    //} 
    //function retreiveAccount() {
    //    debugger;
    //    var oDataUrl = "/_odata/OrganisationSet";

    //    var orgName = $("#hs_careservicenameorg_name").val();

    //    if (orgName == "") {
    //        return;
    //    }

    //    var response = getResponse(oDataUrl);


    //    response = response.filter(x => x.name == orgName);

    //    if (response.length > 0) {

    //        $("#hs_carerorcareserviceid").val(response[0].hs_carerid);
    //    }

    //}

    //function getResponse(oDataUrl) {

    //    var response = null;

    //    $.ajax({

    //        type: "GET",

    //        url: oDataUrl,

    //        dataType: "json",

    //        async: false

    //    }).done(function (json) {

    //        response = json.value;

    //    });

    //    return response;

    //}

    //Make mandatory field
    var MakeRequired = function (fieldName) {
        debugger;
        try {


            if ($("#" + fieldName) != undefined) {
                $("#" + fieldName).prop('required', true);
                $("#" + fieldName).closest(".control").prev().addClass("required");

                // Create new validator
                var Requiredvalidator = document.createElement('span');
                Requiredvalidator.style.display = "none";
                Requiredvalidator.id = fieldName + "Validator";
                Requiredvalidator.controltovalidate = fieldName;
                Requiredvalidator.errormessage = "&lt;a href='#" + fieldName + "_label'&gt;" + $("#" + fieldName + "_label").html() + " is a required field.&lt;/a&gt;";
                Requiredvalidator.initialvalue = "";
                Requiredvalidator.evaluationfunction = function () {
                    var value = $("#" + fieldName).val();
                    if (value == null || value == "") {
                        return false;
                    } else {
                        return true;
                    }
                };

                // Add the new validator to the page validators array:
                // Page_Validators.push(Requiredvalidator);

                var isAlreadyAdded = false;
                // Add the new validator to the page validators array:
                $.each(Page_Validators, function (index, validator) {
                    if (validator.id == Requiredvalidator.id) {
                        isAlreadyAdded = true;
                    }
                });
                if (!isAlreadyAdded)
                    Page_Validators.push(Requiredvalidator);

            }
        }
        catch (error) {
            errorHandler(error);
        }
    }
    //Make UnMandatory
    var MakeNotRequired = function (fieldName) {
        debugger;
        try {
            if ($("#" + fieldName) != undefined) {
                $("#" + fieldName).prop('required', false);
                $("#" + fieldName).closest(".control").prev().removeClass("required");

                $.each(Page_Validators, function (index, validator) {
                    if (validator.id == fieldName + "Validator") {
                        Page_Validators.splice(index, 1);
                    }
                });
            }
        }
        catch (error) {
            errorHandler(error);
        }
    }

});
