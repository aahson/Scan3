$(document).ready(function(){

$('#UpdateButton').after('<button id="deletebutton" type="button" class="btn btn-primary button" style="margin-left:10px;"><span></span> Unsubscribe</button>');

$("#deletebutton").click(function(){
    $('#ita_subscribe_0').attr('checked', 'checked');
    $('#UpdateButton').click();
});

})