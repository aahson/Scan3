
namespace Unify.SCAN.RecommendationDetail {

    export class Main {

        public static OnLoad(executionContext) {
            var formContext = executionContext.getFormContext();
            let fieldsToDisable: string[] = [];
            var lookupAgendaItem = formContext.data.entity.attributes.get("hs_agendaitem");
            var agendaitemid = lookupAgendaItem.getValue()[0].id.slice(1, -1);
            var lookupParentRecommendation = formContext.data.entity.attributes.get("hs_recommendation");
            var recommendationid = lookupParentRecommendation.getValue()[0].id.slice(1, -1);

            Xrm.WebApi.online.retrieveRecord("hs_agendaitem", agendaitemid, "?$select=hs_meetingminutesstatus").then(
                function success(result) {
                    console.log(result);
                    // Columns
                    var meetingMinutesStatus = result["hs_meetingminutesstatus"]; // Guid

                    if (meetingMinutesStatus === 717710002) {//Minutes are finalized

                        fieldsToDisable = ["hs_detail", "hs_status", "hs_statusrationale",
                            "hs_timeframe", "hs_timeframedueby", "hs_qpsresponsible",
                            "hs_dcsywresponsible", "hs_doeresponsible", "hs_qhealthresponsible",
                            "hs_recommendation", "hs_agendaitem", "hs_responsibleagencies", "hs_originatingagendaitem"];
                    }
                    else {

                        fieldsToDisable = ["hs_agendaitem", "hs_case", "hs_responsibleagencies","hs_originatingagendaitem"];

                    }
                    var recDetail = formContext.data.entity;
                    recDetail.attributes.forEach(function (attribute, i) {
                        if (fieldsToDisable.indexOf(attribute.getName()) > -1) {
                            var attributeToDisable = attribute.controls.get(0);
                            attributeToDisable.setDisabled(true);

                        }
                    });
                },
                function (error) {
                    console.log(error.message);
                }
            );

            Xrm.WebApi.online.retrieveRecord("hs_recommendation", recommendationid, "?$select=statuscode").then(
                function success(result) {
                    console.log(result);
                    // Columns
                    //var hs_recommendationid = result["hs_recommendationid"]; // Guid
                    var statuscode_formatted = result["statuscode@OData.Community.Display.V1.FormattedValue"];
                    var statuscode = result["statuscode"]; // Status
                    if (statuscode === 717710002 ||
                        statuscode === 717710003 || statuscode === 717710004) {
                        var notification = "This recommendation has been marked as '" + statuscode_formatted + "' in either" +
                            " this or another agenda item."
                        formContext.ui.setFormNotification(notification, "ERROR", 2);
                    }

                },
                function (error) {
                    console.log(error.message);
                }
            );



        }
    }

}