$(document).ready(function(){
var agendaid = "{{request.params['refid']}}";

$.getJSON("/SCANTeamAgendaItemUpdate/SCANTeamInformationFormPopUp/?id="+agendaid, function( data ) {
   
if(data.Agenda.length>0){
    
for (var i = 0; i < data.Agenda.length; i++) {

const hs_agendaitem_entityname = document.querySelector('#hs_agendaitem_entityname'); 
const hs_agendaitem = document.querySelector('#hs_agendaitem'); 
const hs_agendaitem_name = document.querySelector('#hs_agendaitem_name'); 
hs_agendaitem_entityname.value="hs_agendaitem";
hs_agendaitem.value=data.Agenda[i].hs_agendaitemid;
hs_agendaitem_name.value=data.Agenda[i].hs_name;

hs_agendaitem_name.setAttribute("readonly",true);
const parentAgendaItemName = document.querySelector('#hs_agendaitem_name').parentElement;
const inputGroupBtn  = parentAgendaItemName.querySelector('.input-group-btn');
inputGroupBtn.style.display = 'table-column';

const hs_case_entityname = document.querySelector('#hs_case_entityname'); 
const hs_case = document.querySelector('#hs_case'); 
const hs_case_name = document.querySelector('#hs_case_name'); 
hs_case_entityname.value = 'incident';
hs_case.value=data.Agenda[i].hs_case_id;
hs_case_name.value=data.Agenda[i].hs_case_name;

const hs_agency_entityname = document.querySelector('#hs_agency_entityname'); 
const hs_agency = document.querySelector('#hs_agency'); 
const hs_agency_name = document.querySelector('#hs_agency_name'); 
hs_agency_entityname.value="account";
hs_agency.value=data.Agenda[i].hs_referringagency_id;
hs_agency_name.value=data.Agenda[i].hs_referringagency_name;

const hs_team_entityname = document.querySelector('#hs_team_entityname'); 
const hs_team = document.querySelector('#hs_team'); 
const hs_team_name = document.querySelector('#hs_team_name'); 
hs_team_entityname.value="team";
hs_team.value=data.Agenda[i].hs_team_id;
hs_team_name.value=data.Agenda[i].hs_team_name;

const hs_familyname = document.querySelector('#hs_familyname'); 
hs_familyname.value=data.Agenda[i].hs_familyname;
}
}
});
});
