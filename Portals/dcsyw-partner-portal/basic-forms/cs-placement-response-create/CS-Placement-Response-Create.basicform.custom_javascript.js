$(document).ready(function() {
    debugger
    "{% assign entity_logical_name = 'contact' %}"+
    "{% assign contact = entities[entity_logical_name][request.params.contactid] %}"+
    "{% if contact %}"+
    "{{ contact.fullname }} ({{ contact.parentcustomerid.name }})"+
    "{% endif %}"
    //fetch xml query to retrieve name of lookup id
    var abc="{{request.params['refid']}}";
    //alert(abc);
    $.ajax({
    type: "GET",
    contentType: "application/json; charset=utf-8",
    datatype: "json",
    url: "https://unifydev2partnerportal.powerappsportals.com/_odata/hs_carearrangements?$filter=hs_referral eq '"+abc+"'",
    beforeSend: function(XMLHttpRequest) {
        XMLHttpRequest.setRequestHeader("Accept", "application/json");
    },
    async: false,
    success: function(data, textStatus, xhr) {
    var count = data.value.length;   
       alert(count);     
    },
    error: function(xhr, textStatus, errorThrown) {
       Xrm.Utility.alertDialog(textStatus + " " + errorThrown);
    }
    
});

});