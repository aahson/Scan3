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

$("#hs_case_entityname").val("incident");
$("#hs_case").val(data.Agenda[i].hs_case_id );
$("#hs_case_name").val(data.Agenda[i].hs_case_name );

$("#hs_agency_entityname").val("account");
$("#hs_agency").val(data.Agenda[i].hs_referringagency_id );
$("#hs_agency_name").val(data.Agenda[i].hs_referringagency_name );

$("#hs_team_entityname").val("team");
$("#hs_team").val(data.Agenda[i].hs_team_id );
$("#hs_team_name").val(data.Agenda[i].hs_team_name );
$("#hs_familyname").val(data.Agenda[i].hs_familyname);
}
}
});
});
