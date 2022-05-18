$(document).ready(function(){

//$('#UpdateButton').before('<button id="historybutton" type="button" class="btn btn-primary button" style="margin-right:10px;"><span></span>Case History</button>');

//$('#historybutton').before('<button id="detailsbutton" type="button" class="btn btn-primary button" style="margin-right:10px;"><span></span>Person Details</button>');

//$("#historybutton").click(function(){
//   window.open("https://apps.powerapps.com/play/96a679c9-2253-4d37-9b81-8958b1fd9fb6?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&PersonID="+ $("#hs_personid").val());
$('#UpdateButton').click(function(){
   window.open("https://apps.powerapps.com/play/96a679c9-2253-4d37-9b81-8958b1fd9fb6?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&PersonID="+ $("#hs_personid").val());
});

//$("#detailsbutton").click(function(){
    //$('#ita_subscribe_0').attr('checked', 'checked');
    //$('#UpdateButton').click();
//});

})