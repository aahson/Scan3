$(document).ready(function() {
//$('#hs_name').val($("#hs_referral_name").val().replace("Referral","Referral Response"));
$("#hs_reason").change(function () {
  var reason = $("#hs_reason").val();
  var rational="hs_referralresponserationale";
  if(reason==717710000){
  alert("Selecting ‘No suitable care arrangement match’ for this child / young person requires a mandatory rationale outlining the reasons for this response. This field can also be used to provide additional information if you have selected one of the ‘No capacity’ options. For Example, there may be no current capacity, but you anticipate capacity within a week's time. ");
  MakeRequired(rational);
  } 
 if(reason==717710001){
  //alert("Selecting ‘No suitable care arrangement match’ for this child / young person requires a mandatory rationale outlining the reasons for this response. This field can also be used to provide additional information if you have selected one of the ‘No capacity’ options. For Example, there may be no current capacity, but you anticipate capacity within a week's time. ");
   MakeNotRequired(rational);
  } 
});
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
});


  $( document ).ready(function() {
      
  var reason =  $('#hs_enddate').val;

  //alert(reason);

  
});