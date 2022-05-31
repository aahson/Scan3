var carerOrganisation = [];
var carerOrganisationNFB = [];
var OrgId = null;

// custom submit button on offer form
$(document).ready(function () {
    console.log("Document ready called for offer edit");
    /*
    Care arrangement support is hidden for release 1.2
    Bug 38130: CART - R1.2 - (UAT Only) - Portal Offer - Care Arrangement Supports - When viewing or editing a Care Arrangement Support an error is returned
    Bug 38518: Pre Prod - Portal Offer - No Care Arrangement Support Categories are displayed to select in an Offer on the Portal
    */
    hideCareArrangementSupport();
    addInterventionDateValidator("StartDateValidator", "hs_carearrangementstartdate", "Start date must be within current intervention dates");
    addInterventionDateValidator("EndDateValidator", "hs_carearragementenddate", "End date must be within current intervention dates");

    $('#hs_offerstatus').closest('td').hide();
    $("#hs_serviceoutletreferredlookupforportal").change(function () {
        offerText = $("#hs_name").val();
        if (offerText.startsWith("_Offer")) {
            //alert("Test");
            $("#hs_name").val($("#hs_serviceoutletreferredlookupforportal_name").val() + $("#hs_name").val());
        }
        else {
            var startIndex = $("#hs_name").val().indexOf("_Offer");
            //alert(startIndex);
            $("#hs_name").val($("#hs_serviceoutletreferredlookupforportal_name").val() + $("#hs_name").val().substring(startIndex));
        }
    });
    //onLoadToFilterCareservice();
    //var queryString = window.location.search;
    //var urlParams = new URLSearchParams(queryString);
    if (sessionStorage["postback"] == "true") {
        sessionStorage["postback"] = "false";
        window.location.replace("~/csplacements/placementofferslist/");
    }
    var Subbtn = $('<input/>').attr({ style: 'margin-left:5px', type: 'button', name: 'Submit', value: 'Submit', id: 'Submitbtn', class: 'btn btn-primary button next submit-btn' });
    $("#UpdateButton").after(Subbtn);
    $("#Submitbtn").click(function () {
        $("#hs_offerstatus").val(1);
        sessionStorage["postback"] = "true";
        WebForm_DoPostBackWithOptions(new WebForm_PostBackOptions($(this).prev().attr("name"), '', true, '', '', false, true));
        //window.location.replace("~/csplacements/placementofferslist/");
    });

    $("#UpdateButton").click(function () {

    });

    $("#hs_serviceoutletreferredlookupforportal").change(onPrimaryChange);
    $("#hs_serviceoutletreferredlookupforportal").change(); // This is calling the change handler not sure why? Is this redundant?

    var ids = $("#hs_referral").val();
    retreiveAccountforgroup(); // Not sure why this method is called. Is this redundant.

    // Calculating care arrangement duration initially and then register this function for any changes to these fields.
    careArrangementDuration();

    var startdpcontrol = $('div.control')[5];// care start date
    $(startdpcontrol).on("dp.change", careArrangementDuration);

    var enddpcontrol = $('div.control')[7];// care start date
    $(enddpcontrol).on("dp.change", careArrangementDuration);



    // on change of hs_fostercarerorcareservicenameorganisation
    $("#hs_fostercarerorcareservicenameorganisation").change(retreiveAccount);
    // on change of hs_fostercarerorcareservicenameorganisation 
    $("#hs_fostercarerorcareservicenameorganisation").change(retreiveAccountforgroup);
    //retreivewateryesoffer
    //$("#hs_fostercarerorcareservicenameorganisation").change(retreivewateryesoffer); Mohan - No implementation found
    // on change of hs_fostercarerorcareservicenameorganisation
    $("#hs_carerconsiderationsforthiscarearrangement").change(mandate);
    // on cahng of hs_unavailablereason
    $("#hs_unavailablereason").change(mandatedate);
    $("#hs_unavailablereason").change(mandatedatest);
    $("#hs_aboriginalandortorresstraitislandercultur").change(hideosshowforabor);
    // hs_carerorcareservicehaveapoolorwater
    $("#hs_carerorcareservicehaveapoolorwater").change(mandatecarer);
    //$("#hs_enddate").change(checkstartenddates);
    // on change of care start date
    var dpcontrol = $('div.control')[5];// care start date
    $(dpcontrol).on("dp.change", function (e) {
        //var _date = e.date;
        //alert("carecheckdatestd1");
        //checkcurrentin(ids, e.date);
        onStartDateChange(e.date);

    });
    //on change of care end date 
    var dpcontrol = $('div.control')[7]; // care end date
    $(dpcontrol).on("dp.change", function (e) {
        //var _date = e.date;
        //alert("carecheckdateend1");
        //checkcurrentin(ids, e.date);

        //carecheckdate
    });
    var dpcontrol = $('div.control')[1];//startdate
    //on change of care end date for start
    var dpcontrol = $('div.control')[5];//startdate
    $(dpcontrol).on("dp.change", function (e) {
        // alert("date change 2");
        var _date = e.date;
        var stddate1 = new Date(_date)
        carecheckdate(stddate1);
    });
    var dpcontrol = $('div.control')[7];//enddate
    $(dpcontrol).on("dp.change", function (e) {
        //alert("date change ");
        var _date = e.date;
        var stddate2 = new Date(_date)
        checkdate(stddate2);
    });

    // for start date validation 
    var dpcontrol = $('div.control')[11];//startdate
    $(dpcontrol).on("dp.change", function (e) {
        //alert("date change ");
        var _date = e.date;
        var stddate1 = new Date(_date)
        checkdatestart(stddate1);
    });

    collapsetabs();
    hideosvalueonload();
    hidetabonload();
    //popup(); No implementation was found hence commenting
    // collapsetabs();
    // showSnazzySuccessMessage(); No implementation was found hence commenting
    tooltipdata();
    // addDays(); MComment removing because this is not defied.
    hideosshowforabor();
    retreiveAccountforgroup();
    $("#hs_unavailablereason").change(mandatedate);

    var dpcontrol = $('div.control')[3][4];
    $(dpcontrol).on("dp.change", function (e) {
        //alert("date change ");
        retreivedates();

    });


});

function hideCareArrangementSupport() {

    $("div[data-name='Care Arrangement Supports']").hide();
    $("div[data-name='Care Arrangement Supports']").prevAll("h2").first().hide();

}


function careArrangementDuration() {
    debugger;

    var startdate = $("#hs_carearrangementstartdate").val();

    var enddate = $("#hs_carearragementenddate").val();


    if (startdate != "" && startdate != undefined && enddate != undefined && enddate != "") {
        diffMonths(enddate, startdate)
    } else if (startdate != "" && startdate != undefined && (enddate == undefined || enddate == "")) {
        $("#hs_carearrangementduration").val("Ongoing");
    }
}

function diffMonths(dt2, dt1) {
    var today = new Date(dt2);
    var yearNow = today.getYear();
    var monthNow = today.getMonth();
    var dateNow = today.getDate();

    var end = new Date(dt1);
    var yearDob = end.getYear();
    var monthDob = end.getMonth();
    var dateDob = end.getDate();
    var age = {};
    var ageString = "";
    var yearString = "";
    var monthString = "";
    var dayString = "";
    yearAge = yearNow - yearDob;
    if (monthNow >= monthDob)
        var monthAge = monthNow - monthDob;
    else {
        yearAge--;
        var monthAge = 12 + monthNow - monthDob;
    }
    if (dateNow >= dateDob)
        var dateAge = dateNow - dateDob;
    else {
        monthAge--;
        var dateAge = 31 + dateNow - dateDob;
        if (monthAge < 0) {
            monthAge = 11;
            yearAge--;
        }
    }
    age = {
        years: yearAge,
        months: monthAge,
        days: dateAge + 1
    };
    yearString = " year(s)";
    monthString = " month(s)";
    dayString = " night(s)";
    ageString = (age.years > 0 ? age.years + yearString : "") + (age.months > 0 ? " " + age.months + monthString : "") + (age.days > 0 ? " " + age.days + dayString : "");
            $("#hs_carearrangementduration").val(ageString.toString());
            return ageString;
            }

            function updateTitle() {
            $("#hs_name").val($("#hs_associatedserviceoutlet_name").val() + $("#hs_name").val());
            }

            function retreiveAccount() {
            var spName = $("#hs_fostercarerorcareservicenameorganisation_name").val();
            console.log("spName = " + spName)
            if (spName == "") {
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
            response = response.filter(x => x.name == spName);

            if (response.length > 0) {

            //  $("#hs_fostercarerid").val(response[0].hs_carerid);
            console.log("Filtering first carer only - TODO resolve")
            $("#hs_fostercarersorcareserviceid").val(response[0].hs_carerid); // Why is this only considering first response.

            }

            })
            .fail(function (xhr, ajaxOptions, thrownError) {
            alert(xhr.status);
            alert(xhr.responseText);
            });


            }


            //date time function, common for all date time
            function setDateTimeFieldValue(fieldId, dateValue) {
            var $submitField = $("#" + fieldId);
            var $displayField = $submitField.nextAll(".datetimepicker").children("input");
            var dateFormat = $displayField.attr("data-date-format");
            $submitField.val("");
            $displayField.val("");

            }

            function checkcurrentin(refferalid, comparedate) {
            debugger;
            var settings = {
            "url": "https://prod-24.australiasoutheast.logic.azure.com:443/workflows/f593eeea33bc48ae8ce7252ed20498e6/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=1Z5mKc8MpVXEipQ1GyJ0c1hTvU5ueRrb9i2t-mr4oLc",
            "method": "POST",
            "timeout": 0,
            "headers": {
            "Content-Type": "application/json"
            },
            "data": JSON.stringify({ "referralid": refferalid }),
            };

            $.ajax(settings).done(function (response) {
            console.log(response);
            //alert(response);
            // alert("presenting the available dates");
            if (response.length > 0) {
            var isValid = false;
            response.forEach(function (currentInter) {
                if (currentInter.hs_enddate != null && currentInter.hs_startdate != null) {
                    var startdates = new Date(currentInter.hs_startdate)// new date(response[0].hs_startdate);
                    var endates = new Date(currentInter.hs_enddate);
                    comparedate = new Date(comparedate);
                    if (comparedate >= startdates && comparedate <= endates) {
                        // alert("correct");
                        isValid = true;
                        return;
                    }
                }
            });
            if (isValid) {
            }
            else {
                alert("please provide the dates within the intervention dates")


                var $submitField = $("#" + "hs_carearragementenddate");
                var $displayField = $submitField.nextAll(".datetimepicker").children("input");
                var dateFormat = $displayField.attr("data-date-format");
                $submitField.val("");
                $displayField.val("");


                var $submitField2 = $("#" + "hs_carearrangementstartdate");
                var $displayField2 = $submitField2.nextAll(".datetimepicker").children("input");
                var dateFormat2 = $displayField2.attr("data-date-format");
                $submitField2.val("");
                $displayField2.val("");
            }



        } else { checktodaydate1(); }
    });
    $.ajax(settings).fail(function (xhr, ajaxoptions, thrownerror) {
        alert(xhr.status);
        alert(xhr.responsetext);
    });

}


function callCRMAPI(webTemplateURL) {

    var response = null;

    try {

        $.ajax({

            type: "GET",

            url: webTemplateURL,

            dataType: "json",

            async: false

        }).done(function (json) {

            response = json;

        });

    } catch (e) {

        console.log("getResponse :: " + e.message);

    }

    return response;

}



function collapsetabs() {
    debugger;
    // for Historical care arrangement breakdown issues for this child / young person tab
    $('h2:contains("Historical care arrangement issues for this child / young person")').html("Historical care arrangement issues for this child / young person <span id='collapseIdHcab' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdHcab' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdHcab').hide();
    $("div[data-name='Historical care arrangement issues for this child / young person']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdHcab").click(function () {

        $('#expandIdHcab').show();

        $('#collapseIdHcab').hide();
        $("div[data-name='Historical care arrangement issues for this child / young person']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdHcab").click(function () {

        $('#collapseIdHcab').show();
        $('#expandIdHcab').hide();
        $("div[data-name='Historical care arrangement issues for this child / young person']").fadeOut();
    });


    // for Offer Details tab
    $('h2:contains("Offer Details")').html("Offer Details <span id='collapseIdOd' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdOd' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdOd').hide();
    $("div[data-name='Offer Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdOd").click(function () {

        $('#expandIdOd').show();
        modalDialog();
        $('#collapseIdOd').hide();
        $("div[data-name='Offer Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdOd").click(function () {

        $('#collapseIdOd').show();
        $('#expandIdOd').hide();
        $("div[data-name='Offer Details']").fadeOut();
    });

    //Referral Details

    $('h2:contains("Referral Details")').html("Referral Details <span id='collapseIdRd' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdRd' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdRd').hide();
    $("div[data-name='Referral Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdRd").click(function () {

        $('#expandIdRd').show();
        $('#collapseIdRd').hide();
        $("div[data-name='Referral Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdRd").click(function () {

        $('#collapseIdRd').show();
        $('#expandIdRd').hide();
        $("div[data-name='Referral Details']").fadeOut();
    });


    // for Carer Details tab
    $('h2:contains("Carer Details")').html("Carer Details <span id='collapseIdCd' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdCd' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdCd').hide();
    $("div[data-name='Carer Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdCd").click(function () {

        $('#expandIdCd').show();
        $('#collapseIdCd').hide();
        $("div[data-name='Carer Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdCd").click(function () {

        $('#collapseIdCd').show();
        $('#expandIdCd').hide();
        $("div[data-name='Carer Details']").fadeOut();
    });


    // for Carer Availability Details tab
    $('h2:contains("Carer Availability Details")').html("Carer Availability Details <span id='collapseIdCad' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdCad' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdCad').hide();
    $("div[data-name='Carer Availability Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdCad").click(function () {

        $('#expandIdCad').show();
        $('#collapseIdCad').hide();
        $("div[data-name='Carer Availability Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdCad").click(function () {

        $('#collapseIdCad').show();
        $('#expandIdCad').hide();
        $("div[data-name='Carer Availability Details']").fadeOut();
    });


    // for Child Placement Principle Details tab
    $('h2:contains("Child Placement Principle Details")').html("Child Placement Principle Details <span id='collapseIdCppd' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdCppd' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    $("#hs_dotheymeetthechildplacementprinciple_label").tooltip({
        "html": true, "title": "<span class='tooltiptext'></span> <i>For a non-Aboriginal or Torres Strait Islander carer, do they live near the child / young person’s family or community or language group; OR have a demonstrated capacity to ensure the child / young person’s continuity of connection to kin, country and culture; OR are committed to facilitating contact between the child / young person and their parents and other family members; OR can help the child / young person to maintain contact with their community or language group; OR can help the child / young person to maintain a connection with their Aboriginal or Torres Strait Islander culture; OR preserve and enhance the child / young person’s sense of Aboriginal and / or Torres Strait Islander identity</i> "
    })

    // Hide Collapse Icon on load
    $('#expandIdCppd').hide();
    $("div[data-name='Child Placement Principle Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdCppd").click(function () {

        $('#expandIdCppd').show();
        $('#collapseIdCppd').hide();
        $("div[data-name='Child Placement Principle Details']").fadeIn(1000);
        $("#hs_dotheymeetthechildplacementprinciple_label").tooltip({
            "html": true, "title": "<span class='tooltiptext'></span> <i>For a non-Aboriginal or Torres Strait Islander carer, do they live near the child / young person’s family or community or language group; OR have a demonstrated capacity to ensure the child / young person’s continuity of connection to kin, country and culture; OR are committed to facilitating contact between the child / young person and their parents and other family members; OR can help the child / young person to maintain contact with their community or language group; OR can help the child / young person to maintain a connection with their Aboriginal or Torres Strait Islander culture; OR preserve and enhance the child / young person’s sense of Aboriginal and / or Torres Strait Islander identity</i> "
        })

    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdCppd").click(function () {

        $('#collapseIdCppd').show();
        $('#expandIdCppd').hide();
        $("div[data-name='Child Placement Principle Details']").fadeOut();
        $("#hs_dotheymeetthechildplacementprinciple_label").tooltip({
            "html": true, "title": "<span class='tooltiptext'></span> <i>For a non-Aboriginal or Torres Strait Islander carer, do they live near the child / young person’s family or community or language group; OR have a demonstrated capacity to ensure the child / young person’s continuity of connection to kin, country and culture; OR are committed to facilitating contact between the child / young person and their parents and other family members; OR can help the child / young person to maintain contact with their community or language group; OR can help the child / young person to maintain a connection with their Aboriginal or Torres Strait Islander culture; OR preserve and enhance the child / young person’s sense of Aboriginal and / or Torres Strait Islander identity</i> "
        })

    });


    // for Household Sleeping Configuration tab
    $('h2:contains("Household Sleeping Configuration")').html("Household Sleeping Configuration <span id='collapseIdHsc' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdHsc' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdHsc').hide();
    $("div[data-name='Household Sleeping Configuration']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdHsc").click(function () {

        $('#expandIdHsc').show();
        $('#collapseIdHsc').hide();
        $("div[data-name='Household Sleeping Configuration']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdHsc").click(function () {

        $('#collapseIdHsc').show();
        $('#expandIdHsc').hide();
        $("div[data-name='Household Sleeping Configuration']").fadeOut();
    });


    // forTransport Logistics tab
    $('h2:contains("Transport Logistics")').html("Transport Logistics <span id='collapseIdTl' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdTl' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdTl').hide();
    $("div[data-name='Transport Logistics']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdTl").click(function () {

        $('#expandIdTl').show();
        $('#collapseIdTl').hide();
        $("div[data-name='Transport Logistics']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdTl").click(function () {

        $('#collapseIdTl').show();
        $('#expandIdTl').hide();
        $("div[data-name='Transport Logistics']").fadeOut();
    });

    //Water Safety Summary
    $('h2:contains("Water Safety Summary")').html("Water Safety Summary <span id='collapseIdWss' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdWss' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdWss').hide();
    $("div[data-name='Water Safety Summary']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdWss").click(function () {

        $('#expandIdWss').show();
        $('#collapseIdWss').hide();
        $("div[data-name='Water Safety Summary']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdWss").click(function () {

        $('#collapseIdWss').show();
        $('#expandIdWss').hide();
        $("div[data-name='Water Safety Summary']").fadeOut();
    });

    //
    //Matching Details
    $('h2:contains("Matching Details")').html("Matching Details <span id='collapseIdMd' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdMd' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    // Hide Collapse Icon on load
    $('#expandIdMd').hide();
    $("div[data-name='Matching Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdMd").click(function () {

        $('#expandIdMd').show();
        $('#collapseIdMd').hide();
        $("div[data-name='Matching Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdMd").click(function () {

        $('#collapseIdMd').show();
        $('#expandIdMd').hide();
        $("div[data-name='Matching Details']").fadeOut();
    });

    //Care Arrangement Supports
    $('h2:contains("Care Arrangement Supports")').html("Care Arrangement Supports <span id='collapseIdCac' tabindex='0' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdCac' tabindex='0' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
            // Hide Collapse Icon on load
            $('#expandIdCac').hide();
            $("div[data-name='Care Arrangement Supports']").fadeOut();

            // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
            $("#collapseIdCac").click(function () {

            $('#expandIdCac').show();
            $('#collapseIdCac').hide();
            $("div[data-name='Care Arrangement Supports']").fadeIn(1000);
            });

            // Show collapse icon, hide expand icon and show respective tab on click of expand icon
            $("#expandIdCac").click(function () {

            $('#collapseIdCac').show();
            $('#expandIdCac').hide();
            $("div[data-name='Care Arrangement Supports']").fadeOut();
            });
            $("span.glyphicon").on('keypress', function (e) {
            if (e.which == 13 || e.which == 32) {
            $(this).click();
            }
            });
            }



            function retreiveAccountforgroup() {
            var spName = $("#hs_fostercarerorcareservicenameorganisation").val();
            console.log("hs_fostercarerorcareservicenameorganisation = " + spName)
            var aboValue = $("#hs_aboriginalandortorresstraitislandercultur").val();
            debugger;
            if (spName == "") {
            return;
            }
            var settings = {
            "url": "https://prod-04.australiasoutheast.logic.azure.com:443/workflows/ec3e031caf3a41a196aca6f7d83a9ad2/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=IJUK5N7yehSBdXKxxtmX81uSIxzjjJSbNz8Pb6G8dpU",
            "method": "POST",
            "timeout": 0,
            "headers": {
            "Content-Type": "application/json"
            },

            };

            $.ajax(settings).done(function (response) {
            console.log(response);

            response = response.filter(x => x.accountid == spName);
        if (response.length > 0) {

            var groupval = response[0].hs_group;
            if (groupval == 717710000 && groupval != null) {
                var Demographic = $('div[data-name="Carer Details"]').closest('.tab');
                var Demographiclabel = Demographic.prev('.tab-title');
                Demographiclabel.show();

                // $("#hs_carerconsiderationsforthiscarearrangement").closest("td").show();
                $("#hs_carerconsiderationsdescription").closest("td").show();
                //care availability details
                var cad = $('div[data-name="Carer Availability Details"]').closest('.tab');
                var cadlable = cad.prev('.tab-title');
                cadlable.show();
                $(".section[data-name='tab_6_section_1']").closest("fieldset").show();//tab_6_section_1

                $("#hs_unavailablereason").closest("td").show();
                $("#hs_startdate").closest("td").show();
                $("#hs_enddate").closest("td").show();
                $("#hs_description").closest("td").show();

                $("#hs_carerorcareservicehaveapoolorwaterhazard").closest("td").show();
                $("#hs_wasthewrittenreferralinformationprovided").closest("td").show();
                var wasthe = "hs_wasthewrittenreferralinformationprovided";
                MakeRequired(wasthe);
                $("#hs_serviceprovidersupportsforcarer").closest("td").show()
                //house hold sleeping configuration
                var Demographic1 = $('div[data-name="Household Sleeping Configuration"]').closest('.tab');
                var Demographiclabel1 = Demographic1.prev('.tab-title');
                Demographiclabel1.show();
                $("#hs_householdsleepingconfiguration").closest("td").show()
                //mandate serrvice provider
                // var reason = $("#hs_unavailablereason").val();
                var std = "hs_householdsleepingconfiguration";
                MakeRequired(std);
                // make hs_carerconsiderationsforthiscarearrangement mandate for foster
                $("#hs_carerconsiderationsforthiscarearrangement").closest("td").show();
                if (aboValue == 717710004 || aboValue == 717710000 || aboValue == 717710001) {
                    var ck1 = "hs_fromorcompatiblewithcommunity";
                    var ck2 = "hs_dotheymeetthechildplacementprinciple";

                    $("#hs_fromorcompatiblewithcommunity").closest("td").show();
                    $("#hs_dotheymeetthechildplacementprinciple").closest("td").show();
                    MakeRequired(ck1);
                    MakeRequired(ck2);

                    var des = "hs_childplacementprincipledescription";
                    MakeRequired(des);

                } else {
                    $("#hs_fromorcompatiblewithcommunity").closest("td").hide//hs_currenttraumabasedbehavioursb

                    $("#hs_dotheymeetthechildplacementprinciple").closest("td").hide();
                    MakeNotRequired(ck1);
                    MakeNotRequired(ck2);
                }
            }

            else {
                var Demographic = $('div[data-name="Carer Details"]').closest('.tab');
                var Demographiclabel = Demographic.prev('.tab-title');
                Demographiclabel.hide();
                //alert("hide carer");

                $("#hs_carerconsiderationsdescription").closest("td").hide();
                //care availability details
                var cad = $('div[data-name="Carer Availability Details"]').closest('.tab');
                var cadlabel = cad.prev('.tab-title');
                cadlabel.hide();
                $(".section[data-name='tab_6_section_1']").closest("fieldset").hide();//tab_6_section_1
                //make hs_carerconsiderationsforthiscarearrangement non mandate for foster
                $("#hs_carerconsiderationsforthiscarearrangement").closest("td").hide();
                var crarrang = "hs_carerconsiderationsforthiscarearrangement";
                MakeNotRequired(crarrang);
                $("#hs_unavailablereason").closest("td").hide();
                $("#hs_startdate").closest("td").hide();
                $("#hs_enddate").closest("td").hide();
                $("#hs_description").closest("td").hide();
                $("#hs_fromorcompatiblewithcommunity").closest("td").hide();
                $("#hs_dotheymeetthechildplacementprinciple").closest("td").hide()
                $("#hs_carerorcareservicehaveapoolorwaterhazard").closest("td").hide()
                $("#hs_wasthewrittenreferralinformationprovided").closest("td").hide()
                var wasthe = "hs_wasthewrittenreferralinformationprovided";
                MakeNotRequired(wasthe);
                $("#hs_serviceprovidersupportsforcarer").closest("td").hide()
                //
                var Demographic = $('div[data-name="Household Sleeping Configuration"]').closest('.tab');
                var Demographiclabel = Demographic.prev('.tab-title');
                Demographiclabel.hide();
                $("#hs_householdsleepingconfiguration").closest("td").hide()
                var std = "hs_householdsleepingconfiguration";
                MakeNotRequired(std);
                // make hs_carerconsiderationsforthiscarearrangement mandate for foster
                var crarrang = "hs_carerconsiderationsforthiscarearrangement";
                MakeNotRequired(crarrang);
                if (aboValue == 717710004 || aboValue == 717710000 || aboValue == 717710001) {
                    var des = "hs_childplacementprincipledescription";
                    MakeRequired(des);
                } else {
                    MakeNotRequired(des);
                }

            }
        }

    })
        .fail(function (xhr, ajaxOptions, thrownError) {
            alert(xhr.status);
            alert(xhr.responseText);
        });
}

function mandatecarer() {
    //var isdateofbirthknown=$('#hs_isdateofbirthknown').is(":checked");
    var yes = $("#hs_carerorcareservicehaveapoolorwater_1").is(":checked");
    var des = "hs_detailsofpoolorwaterhazardwatersafetyml";
    //alert(yes);
    if (yes == true) {
        MakeRequired(des);
    }
    else {
        MakeNotRequired(des);
    }
}

function mandate() {
    var yes = $("#hs_carerconsiderationsforthiscarearrangement_1").is(":checked");
    var des = "hs_carerconsiderationsdescription";
    // alert(yes);
    if (yes == true) {
        MakeRequired(des);
    }
    else {
        MakeNotRequired(des);
    }
}

//make mandate if hs_unavailablereason contains some value
function mandatedate() {

    var reason = $("#hs_unavailablereason").val();
    // var std = "hs_startdate";
    var enddateval = "hs_enddate";

    if (reason != "") {
        MakeRequired(enddateval);
    }
    else {
        MakeNotRequired(enddateval);
    }

}

function mandatedatest() {

    var reason = $("#hs_unavailablereason").val();
    var std = "hs_startdate";

    if (reason != "") {
        // MakeRequired(std);
    }
    else {
        //MakeNotRequired(std);
    }

}


//Make mandatory field
var MakeRequired = function (fieldName) {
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
            Page_Validators.push(Requiredvalidator);
        }
    }
    catch (error) {
        errorHandler(error);
    }
}
//Make UnMandatory
var MakeNotRequired = function (fieldName) {
    try {
        if ($("#" + fieldName) != undefined) {
            $("#" + fieldName).prop('required', false);
            $("#" + fieldName).closest(".control").prev().removeClass("required");

            $.each(Page_Validators, function (index, validator) {
                if (validator.id == fieldName + "Validator") {
                    Page_Validators.splice(index, [0]);
                }
            });
        }
    }
    catch (error) {
        errorHandler(error);
    }
}

function tooltipdata() {


    $("#hs_carerconsiderationsdescription_label").tooltip({ "html": true, "title": "<span class='tooltiptext'></span> <i>Considerations may include carer health concerns, physical ability, lifestyle or age in relation to the child or young person's needs </i> " })

    $("#hs_fromorcompatiblewithcommunity_label").tooltip({
        "html": true, "title": "<span class='tooltiptext'></span> <i> Is the carer from the child / young person’s community or language group OR an Aborignal or Torres Strait Islander who is compatible with the child’s community or language group OR another Aboriginal or Torres Strait Islander person?</i > "
    })

    $("#hs_dotheymeetthechildplacementprinciple_label").tooltip({
        "html": true, "title": "<span class='tooltiptext'></span> <i>For a non-Aboriginal or Torres Strait Islander carer, do they live near the child / young person’s family or community or language group; OR have a demonstrated capacity to ensure the child / young person’s continuity of connection to kin, country and culture; OR are committed to facilitating contact between the child / young person and their parents and other family members; OR can help the child / young person to maintain contact with their community or language group; OR can help the child / young person to maintain a connection with their Aboriginal or Torres Strait Islander culture; OR preserve and enhance the child / young person’s sense of Aboriginal and / or Torres Strait Islander identity</i> "
    })

    $("#hs_rationaleforlevelofmatchandrequestedml_label").tooltip({
        "html": true, "title": "<span class='tooltiptext'></span> <i>Provide information about the match of the care arrangement in meeting the child’s care needs. Consider the support levels of all children in the care arrangement, the impact of caring for the referred child in addition to any other children, any known pre-existing relationships between children in the household or if relevant, any history of sexually reactive behaviours.Include proposed additional supports, services or strategies  to minimise the likelihood of care arrangement disruption.</i> "
    })

}



// hide cs placement tab on loaf of the form
function hidetabonload() {
    var Demographic = $('div[data-name="CS Placement Offer"]').closest('.tab');
    var Demographiclabel = Demographic.prev('.tab-title');
    Demographiclabel.hide();
    //hide section
    $('table[data-name="Are you sure you want to create a new Offer ?"]').closest('fieldset').find("input,button,textarea,select").attr("readonly", true);
}

// care aggrement date cannot be greater than care start date 
function carecheckdate(crenddt) {
    var std = $("#hs_carearrangementstartdate").val();
    var stddate = new Date(crenddt)
    //alert(stddate);
    var end = $("#hs_carearragementenddate").val();
    var enddate = crenddt;
    //alert(enddate);
    if (end != "") {
        if (std > end) {
            alert("End date cannot be before start date");
            setDateTimeFieldValue("hs_carearragementenddate", null);
        }

    }

}
// check end date  validation
function checkdate(enddt) {
    var std = $("#hs_carearrangementstartdate").val();
    var stddate = new Date(std)
    // alert(stddate);
    var end = $("#hs_carearragementenddate").val();
    var enddate = enddt;
    // alert(enddate);
    if (enddt != "") {
        if (std > end) {
            alert("End date cannot be before start date");
            setDateTimeFieldValue("hs_carearragementenddate", null);
        }

    }

}

//check end date validations on start date and today date
function checkdatestart(startdat) {
    //var std = $("#hs_startdate").val();
    var stddate = startdat;
    //alert(stddate);
    var end = $("#hs_enddate").val();
    var enddate = new Date(end);
    var now1 = date.now;

    // alert(enddate);
    var today = new Date();
    if (today < stddate) {
        if (enddate != "") {
            if (stddate > enddate) {
                alert("End date cannot be before start date");
                setDateTimeFieldValue("hs_startdate", null);
            }
        }
    }
    else {
        alert("Start date cannot be in the past");
        setDateTimeFieldValue("hs_startdate", null);
    }
}



// JavaScript source code

function hideosvalueonload() {
    debugger;
    var aboValue = $("#hs_levelofmatch").val();
    if (aboValue == "") {
        $("#hs_levelofmatch option[value='4']").remove();
    }
}


function hideosshowforabor() {
    debugger;
    var aboOsValue = $("#hs_aboriginalandortorresstraitislandercultur").val();

    if (aboOsValue == 717710004 || aboOsValue == 717710000 || aboOsValue == 717710001) {
        var Demographic = $('div[data-name="Child Placement Principle Details"]').closest('.tab');
        var Demographiclabel = Demographic.prev('.tab-title');
        Demographiclabel.show();
        //alert("if");
    }
    else
    //alert("else");
    {
        var Demographic = $('div[data-name="Child Placement Principle Details"]').closest('.tab');
        var Demographiclabel = Demographic.prev('.tab-title');
        Demographiclabel.hide();
    }
}


function checktodaydate1() {
    // var stddate2 = startdat2;
    var std = $("#hs_carearrangementstartdate").val();
    var std1 = new Date(std);
    // alert(std1);
    var today = new Date();
    today = today.clearTime();
    //alert(today);
    if (std1 < today) {
        alert("A care arrangement cannot be in the past");
        //  setDateTimeFieldValue("hs_carearrangementstartdate", today);
        setDateTimeFieldValue("hs_carearrangementstartdate", null);
    }
}



function onLoadToFilterCareservice() {
    // alert("inside Fun");
    // Get the Account Information (Guid) from that field
    var loggedInUserAccountGUID = "efdd498b-d13e-eb11-a813-000d3a6a0b70";//$('#parentaccountid').val();

    // Get All accounts which does not belongs to logged in user's account
    var getContacts_FilteredOut = "/_odata/ContactSet/?$filter=parentcustomerid/Id ne (guid'" + loggedInUserAccountGUID + "')";
    //GetContacts();
    var response = callCRMAPI(getContacts_FilteredOut);

}


function onPrimaryChange() {
    debugger;
    //onSelect get the organisation GUID
    $("button[title='Select']").each(function (index) {
        debugger;
        if (index == 0) {
            $(this).click(
                function () {
                    var selectedData = $('tr.selected.info')[0].childNodes[1].dataset.value;
                    OrgId = JSON.parse(selectedData).Id;
                    sessionStorage["OrgId"] = OrgId;

                }
            );
        }
    });

    if (sessionStorage["OrgId"] == null) {
        console.log("OrgId not found");
        return; // come out 
    }

    var webTemplateURL = "/lookupfilterquery2/?id=" + sessionStorage["OrgId"];
    carerOrganisation = [];
    carerOrganisationNFB = [];
    var primaryValue = $("#hs_serviceoutletreferredlookupforportal").val();
    var primaryValueName = $("#hs_serviceoutletreferredlookupforportal_name").val();


    $("#hs_fostercarerorcareservicenameorganisation").empty();
    if (primaryValue != null && primaryValue != "") {
        var data = callCRMAPI(webTemplateURL);
        var isAccountNFB_api_webtemplate = "/ca-isaccountnfb/?id=" + sessionStorage["OrgId"];
        var isAccountNFB_api_response = callCRMAPI(isAccountNFB_api_webtemplate);
        var isNFBAccountSelected = false;
        if (isAccountNFB_api_response != null && isAccountNFB_api_response.results.length > 0)
            isNFBAccountSelected = true;

        if (isNFBAccountSelected) {
            // No results were found. Assuming this to be NFB, so populating the results with NFB org ID.
            var data1 = "{\"results\":[{\"Id\":\"" + sessionStorage["OrgId"] + "\",\"Name\":\"" + primaryValueName + "\"}]}";
            carerOrganisationNFB.push(JSON.parse(data1));
            // Set name of the service provider if it is NFB
            debugger;
            console.log("Setting the values automatically");
            $("#hs_fostercarerorcareservicenameorganisation").val(sessionStorage["OrgId"]);
            $("#hs_fostercarerorcareservicenameorganisation_name").val(primaryValueName);
            $("#hs_fostercarerorcareservicenameorganisation_entityname").val("account");
            retreiveAccount();
            retreiveAccountforgroup();

        }
        else if (data != null && data.results.length > 0) {
            carerOrganisation = data.results;
        }
        else {
            console.log("The selected service provider does not have any affiliated carer entities");
            //alert("The selected family based service provider does not have any affiliated carer entities");
        }



    }
}

function onStartDateChange(stDate) {
    debugger;

    var careArrangments = [];
    var referalId = $('#hs_referral').val();
    var webTemplateURL = "/validatecarearrangementstartdate/?id=" + referalId;
    if (referalId != null && referalId != "") {
        var data = callCRMAPI(webTemplateURL);
        //alert("Response data : " + data);
        if (data != null) {
            if (data.results.length > 0) {
                careArrangments = data.results;
                if (careArrangments[0] != null && (careArrangments[0].StartDate != null || careArrangments[0].StartDate != "")) {
                    var std1 = new Date(stDate);
                    var refStartDate = careArrangments[0].StartDate;
                    var refStartDateFormatted = new Date(refStartDate);
                    var std1FOrmated = std1.clearTime();
                    refStartDateFormatted = refStartDateFormatted.addDays(1).clearTime();
                    if (+std1FOrmated != +refStartDateFormatted) {
                        if ($('#hs_carearrangementstartdatediffersfromrequ_0') != null && $('#hs_carearrangementstartdatediffersfromrequ_1')[0] != null) {
                            if ($('#hs_carearrangementstartdatediffersfromrequ_0')[0] != null && $('#hs_carearrangementstartdatediffersfromrequ_1')[0] != null) {
                                $('#hs_carearrangementstartdatediffersfromrequ_0')[0].checked = false;
                                $('#hs_carearrangementstartdatediffersfromrequ_1')[0].checked = true;
                            }
                        }
                    }
                    else {
                        if ($('#hs_carearrangementstartdatediffersfromrequ_0') != null && $('#hs_carearrangementstartdatediffersfromrequ_1')[0] != null) {
                            if ($('#hs_carearrangementstartdatediffersfromrequ_0')[0] != null && $('#hs_carearrangementstartdatediffersfromrequ_1')[0] != null) {
                                $('#hs_carearrangementstartdatediffersfromrequ_0')[0].checked = true;
                                $('#hs_carearrangementstartdatediffersfromrequ_1')[0].checked = false;
                            }
                        }
                    }
                }
            }
        }
    }
}



function modalDialog() {
    $(".modal-content").on("loaded", function () {
        debugger;
        console.log('model open called 1');
        //$(".jquery-bootstrap-pagination").hide(); //MComment Not sure why pagination is disabled.
        var primaryValue = $("#hs_serviceoutletreferredlookupforportal").val();
        var viewName = $('#filterDropdownId')[0].innerText;
        // carerOrganisationNFB = sessionStorage["carerOrganisationNFB"];
        // alert(carerOrganisationNFB);
        if (primaryValue == null || primaryValue == "") {
            $(".table.table-fluid.table-hover")[1].children[1].remove();
            $(".view-empty.message")[1].style = "display: contents;";
            $(".jquery-bootstrap-pagination").hide();

            $(".table.table-fluid.table-hover")[0].children[1].remove();
            $(".view-empty.message")[0].style = "display: contents;";
            $(".jquery-bootstrap-pagination").hide();
        }
        if (primaryValue != null && primaryValue != "" && carerOrganisationNFB.length == 0) {// && viewName == " Foster and Kinship Carers") {
            if (carerOrganisation.length > 0) {
                var objServiceCode = carerOrganisation;
                if (objServiceCode.length > 0) {


                    var popupdiv = $('div.view-grid')[1]; //added for 33516
                    var objTbody = $(popupdiv).find('tbody')[0];
                    if (objTbody) {
                        console.log(objTbody)
                        var i; var j; var isTrreq;
                        for (i = 0; i < objTbody.children.length; i += 1) {
                            console.log(i)
                            isTrreq = false;
                            for (j = 0; j < objServiceCode.length; j += 1) {
                                if (objServiceCode[j].Id === objTbody.children[i].dataset.id) {
                                    isTrreq = true;
                                }
                            }
                            if (!isTrreq) {
                                console.log("Removing data 1 - " + objTbody.children[i])
                                objTbody.children[i].remove();
                                i = -1;
                            }
                        }
                    }
                } else {
                    $(".table.table-fluid.table-hover")[1].children[1].remove();
                    $(".view-empty.message")[1].style = "display: contents;";
                    $(".jquery-bootstrap-pagination").hide();
                }
            } else {
                $(".table.table-fluid.table-hover")[0].children[1].remove();
                $(".view-empty.message")[0].style = "display: contents;";
                $(".jquery-bootstrap-pagination").hide();
            }
        }
        if (primaryValue != null && primaryValue != "" && carerOrganisationNFB.length > 0) {
            if (carerOrganisationNFB.length > 0) {
                var objServiceCode = carerOrganisationNFB;
                if (objServiceCode.length > 0) {

                    var popupdiv = $('div.view-grid')[1]; //added for 33516
                    var objTbody = $(popupdiv).find('tbody')[0];
                    if (objTbody) {
                        var i; var j; var isTrreq;
                        for (i = 0; i < objTbody.children.length; i += 1) {
                            isTrreq = false;
                            for (j = 0; j < objServiceCode.length; j += 1) {
                                if (objServiceCode[j].results[0].Id === objTbody.children[i].dataset.id) {
                                    isTrreq = true;
                                }
                                if (!isTrreq) {
                                    console.log("Removing data 2 - " + objTbody.children[i])
                                    objTbody.children[i].remove();
                                    i = -1;
                                }
                            }
                        }
                    }

                } else {
                    $(".table.table-fluid.table-hover")[1].children[1].remove();
                    $(".view-empty.message")[1].style = "display: contents;";
                    $(".jquery-bootstrap-pagination").hide();
                }
            } else {
                $(".table.table-fluid.table-hover")[0].children[1].remove();
                $(".view-empty.message")[0].style = "display: contents;";
                $(".jquery-bootstrap-pagination").hide();
            }

        }
        //$('div.view-grid').hide();
    });
}

function addInterventionDateValidator(id, elementId, errorMessage, evaluationFunction) {
    debugger;
    if (typeof (Page_Validators) == 'undefined') return;

    // my custom validator
    var newValidator = document.createElement('span');
    newValidator.style.display = "none";
    newValidator.id = id;
    newValidator.controltovalidate = elementId + "_datepicker_description";
    newValidator.errormessage = "<a href='#" + elementId + "_datepicker_description'>" + errorMessage + "</a>";
    newValidator.validationGroup = ""; // Set this if you have set ValidationGroup on the form
    newValidator.initialvalue = "";
    newValidator.evaluationfunction = function () {
        console.log("Started validation of " + elementId);

        var currentValue = new Date($("#" + elementId).val());
        if ($("#" + elementId).val().length == 0)
            return true;

        var interventionDates_api_webtemplate = "/getReferralInterventionDates/?id=" + $("#hs_referral").val();
        var interventionDates_api_response = callCRMAPI(interventionDates_api_webtemplate);

        if (interventionDates_api_response.results.length == 0)
            return true;

        var interventionDatesEmpty = true;
        var isValid = false;




        for (let i = 0; i < interventionDates_api_response.results.length; i++) {
            var startDate = (interventionDates_api_response.results[i].startDate == "" || interventionDates_api_response.results[i].startDate == null) ? null : interventionDates_api_response.results[i].startDate;
            var endDate = (interventionDates_api_response.results[i].endDate == "" || interventionDates_api_response.results[i].endDate == null) ? null : interventionDates_api_response.results[i].endDate;

            //only intervention start date defined
            if ((startDate != null) && (endDate == null)) {
                var utcCorrectedinterventionStartDate = new Date(startDate).addDays(1).clearTime();

                interventionDatesEmpty = false;
                if (utcCorrectedinterventionStartDate <= currentValue)
                    isValid = true;
            }
            //only intervention end date set
            else if ((startDate == null) && (endDate != null)) {
                var utcCorrectedinterventionEndDate = new Date(endDate).addDays(1).clearTime();

                interventionDatesEmpty = false;
                if (utcCorrectedinterventionEndDate >= currentValue)
                    isValid = true;
            }
            //both dates set
            else if ((startDate != null) && (endDate != null)) {
              var utcCorrectedinterventionEndDate = new Date(endDate).addDays(1).clearTime();
              var utcCorrectedinterventionStartDate = new Date(startDate).addDays(1).clearTime();

                interventionDatesEmpty = false;
                if (utcCorrectedinterventionStartDate <= currentValue &&
                    utcCorrectedinterventionEndDate >= currentValue)
                    isValid = true;
            }
            //both dates not set
            else if ((startDate == null) && (endDate == null)) {
                interventionDatesEmpty = true;

            }
            if (isValid || interventionDatesEmpty) // Exit when first valid intervention type is identified.
                return true;
        }
        return false;

        //return (isValid || interventionDatesEmpty);

    };

    Page_Validators.push(newValidator);

    // Wire-up the click event handler of the validation summary link
    $("a[href='#" + elementId + "_datepicker_description']").on("click", function () { scrollToAndFocus(elementId + "_datepicker_description", elementId + "_datepicker_description"); });

}

