$(document).ready(function(){

//$('#UpdateButton').before('<button id="historybutton" type="button" class="btn btn-primary button" style="margin-right:10px;"><span></span>Case History</button>');

//$('#historybutton').before('<button id="detailsbutton" type="button" class="btn btn-primary button" style="margin-right:10px;"><span></span>Person Details</button>');

//$("#historybutton").click(function(){
//   window.open("https://apps.powerapps.com/play/78164871-68b9-4cc6-938b-f3b34f314ba2?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&PersonID="+ $("#hs_personid").val());
$('#UpdateButton').click(function(){
   window.open("https://apps.powerapps.com/play/b8f46dc0-d96b-4762-98f3-96cafc00de5b?tenantId=95b907c2-752b-4850-88ad-86939ce522f0&PersonID="+ $("#hs_personid").val());
});

//$("#detailsbutton").click(function(){
    //$('#ita_subscribe_0').attr('checked', 'checked');
    //$('#UpdateButton').click();
//});

})