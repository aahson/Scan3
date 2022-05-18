$(document).ready(function () {
    debugger;
    $("#hs_serviceoutletreferredlookupforportal").change(onPrimaryChange);
    $("#hs_serviceoutletreferredlookupforportal").change();
    modalDialog();
});

function onPrimaryChange() {
    carerOrganisation = [];

    // get id of selected primary field
    // this will work only if you render primary field as dropdown
    // let primaryValue = $("#hs_serviceoutletreferredlookupforportal option:selected").val();
    var primaryValue = $("#hs_serviceoutletreferredlookupforportal").val();
    // remove all option from dependent field
    $("#hs_fostercarerorcareservicenameorganisation").empty();

    if (primaryValue != null && primaryValue != "") {
        // request to our custom page with id as parameter
        $.getJSON("/lookupfilterquery1?id=" + primaryValue, function (data) {
            if (data.results.length > 0) {
                //create option for each returned entity
                data.results.forEach(element => {
                    // let option = document.createElement("option");
                    // option.value = element.Id;
                    // option.innerText = element.Name;
                    // $("#dwc_secondarycategorization").append(option); 
                    // alert("SO-" + element.Id);
                    $.getJSON("/lookupfilterquery2?id=" + element.Id, function (data) {
                        if (data.results.length > 0) {
                            //create option for each returned entity
                            data.results.forEach(element => {

                                $.getJSON("/lookupfilterquery3?id=" + element.Id, function (data) {
                                    if (data.results.length > 0) {
                                        carerOrganisation.push(data);

                                        //create option for each returned entity
                                        data.results.forEach(element => {
                                            // alert("Org related to Carer-" + element.Id);
                                            //let option = document.createElement("option");
                                            //option.value = element.Id;
                                            //option.innerText = element.Name;
                                            //$("#hs_fostercarerorcareservicenameorganisation").append(option);

                                        });
                                    }
                                });
                            });
                        }
                    });
                });
            }
        });
    }
}

function modalDialog() {
    $(".modal-content").on("loaded", function () {
        debugger;
        var primaryValue = $("#hs_serviceoutletreferredlookupforportal").val();
        // remove all option from dependent field
               
        var viewName = $('#filterDropdownId')[0].innerText;
      //  window.alert("Name of view is" + viewName);
        if (primaryValue != null && primaryValue != "" && viewName == " Foster and Kinship Carers") {
            if (carerOrganisation.length > 0) {
                var objServiceCode = carerOrganisation;



                if (objServiceCode.length > 0) {
                    //var previous = $('[data-id="' + primaryValue + '"]').parent();
                    //var objTbody = previous.closest('tbody');
                    var objTbody;
                    $('tbody').each(function (index) {
                        if (index === 3) {
                            objTbody = $(this);
                        }
                    });



                    var i; var j; var isTrreq;
                    for (i = 0; i < objTbody.children().length; i += 1) {
                        isTrreq = false;
                        for (j = 0; j < objServiceCode.length; j += 1) {
                            if (objServiceCode[j].results[0].Id === objTbody.children()[i].dataset.id) {
                                isTrreq = true;
                            }
                        }
                        if (!isTrreq) {
                            objTbody.children()[i].remove();
                            i = -1;
                        }
                    }
                } else {
                    $(".table.table-fluid.table-hover")[1].children[1].remove();
                    $(".view-empty.message")[1].style = "display: contents;";
                }
            } else {
                $(".table.table-fluid.table-hover")[0].children[1].remove();
                $(".view-empty.message")[0].style = "display: contents;";
            }
        }
    });
}