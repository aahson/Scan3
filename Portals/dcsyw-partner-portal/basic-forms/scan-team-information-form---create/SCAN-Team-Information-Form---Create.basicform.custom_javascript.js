$(document).ready(function(){
var agendaid = "{{request.params['refid']}}";

$.getJSON("/SCANTeamAgendaItemUpdate/SCANTeamInformationFormPopUp/?id="+agendaid, function( data ) {
   
if(data.Agenda.length>0){
    
for (var i = 0; i < data.Agenda.length; i++) {

$("#hs_agendaitem_entityname").val("hs_agendaitem");
$("#hs_agendaitem").val(data.Agenda[i].hs_agendaitemid );
$("#hs_agendaitem_name").val(data.Agenda[i].hs_name );

$('#hs_agendaitem_name').attr("readonly","readonly");
//$("#hs_agendaitem_name").parent().find('.input-group-btn').hide();
$("#hs_agendaitem_name").parent().find('.input-group-btn').css('display','table-column');
}
}
});
});
