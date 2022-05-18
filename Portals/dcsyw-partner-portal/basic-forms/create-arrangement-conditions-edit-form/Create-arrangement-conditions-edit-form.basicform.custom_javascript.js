$(document).ready(function () {
    debugger;
alert("df");
    $("#hs_carearrangementconditioncategory").change(mandate);
    mandate();
});

function mandate()
debugger;
var cat = $("#hs_carearrangementconditioncategory").val();
var details = $("#hs_carearrangementconditiondetails").val();
  alert(cat);
{

    if (cat != 1) {

        alert("1");
        MakeRequired(details);
    }
    else {

        MakeNotRequired(details);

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
                    Page_Validators.splice(index, 1);
                }
            });
        }
    }
    catch (error) {
        errorHandler(error);
    }
}
