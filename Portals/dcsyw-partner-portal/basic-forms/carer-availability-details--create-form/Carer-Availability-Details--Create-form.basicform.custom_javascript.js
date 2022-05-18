$(document).ready(function () {
    mandatedate();
    $("#hs_type option[value='3']").hide();
    $("#hs_type option[value='5']").hide();
    debugger;
    $("#hs_unavailablereason").change(mandatedate);

    var dpcontrol = $('div.control')[1];//startdate
    $(dpcontrol).on("dp.change", function (e) {
        // alert("date change ");
        var _date = e.date;
        var stddate = new Date(_date)
        checkdatestart('Start Date', stddate);
    });

    var dpcontrolEnd = $('div.control')[2];//startdate
    $(dpcontrolEnd).on("dp.change", function (e) {
        // alert("date change ");
        var _date = e.date;
        var stddate = new Date(_date)
        checkdatestart('End Date', stddate);
    });
});

function checkdatestart(field, stddate) {
    debugger;
    var start = $("#hs_startdate").val();
    var startdate = new Date(start);
    //alert(stddate);
    var end = $("#hs_enddate").val();
    var enddate = new Date(end);
    //var now1 = date.now;

    // alert(enddate);
    var today = new Date();
    if (today < stddate) {
        if (enddate != "") {
            if (startdate > enddate) {
                if (field === 'Start Date') {
                    alert("Start Date cannot be after End Date");
                    setDateTimeFieldValue("hs_startdate", null);
                } else {
                    alert("End Date cannot be before Start Date");
                    setDateTimeFieldValue("hs_enddate", null);
                }
            }
        }
    }
    else {
        alert(field + " cannot be in the past");        
        setDateTimeFieldValue("hs_" + field.replace(" ", "").toLowerCase(), null);
    }
}
//date time function, common for all date time
function setDateTimeFieldValue(fieldId, dateValue) {
    var $submitField = $("#" + fieldId);
    var $displayField = $submitField.nextAll(".datetimepicker").children("input");
    var dateFormat = $displayField.attr("data-date-format");
    $submitField.val("");
    $displayField.val("");
}


 // on cahng of hs_unavailablereason
	
	function mandatedate() {

    var reason = $("#hs_unavailablereason").val();
    // var std = "hs_startdate";
    var enddateval = "hs_enddate";
    var stddate = "hs_startdate";

    if (reason != "") {
        MakeRequired(enddateval);
        MakeRequired(stddate);
    }
    else if(reason == "")
     {
        MakeNotRequired(enddateval);
        MakeNotRequired(stddate);
    }
else {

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
 if (validator.id == fieldName+"Validator") {
 Page_Validators.splice(index, 1);
 }
 }); 
 }
 }
 catch (error) {
 errorHandler(error);
 }
 }
