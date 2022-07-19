namespace Unify.SCAN.RecommendationDetail {

    export class Main {

        public static OnLoad(executionContext) {
            var formContext = executionContext.getFormContext();
            let fieldsToDisable: string[] = [];
            var lookupAgendaItem = formContext.data.entity.attributes.get("hs_agendaitem"); 
            var agendaitemid = lookupAgendaItem.getValue()[0].id.slice(1, -1);
            
            Xrm.WebApi.online.retrieveRecord("hs_agendaitem", agendaitemid, "?$select=hs_meetingminutesstatus").then(
                function success(result) {
                    console.log(result);
                    // Columns
                    var meetingMinutesStatus = result["hs_meetingminutesstatus"]; // Guid

                    if (meetingMinutesStatus == "717710002") {//Minutes are finalized
                        fieldsToDisable = ["hs_detail", "hs_status", "hs_statusrationale",
                            "hs_timeframe", "hs_timeframedueby", "hs_qpsresponsible",
                            "hs_dcsywresponsible", "hs_doeresponsible", "hs_qhealthresponsible",
                            "hs_recommendation", "hs_agendaitem"];
                    }
                    else {

                        fieldsToDisable = ["hs_detail", "hs_status", "hs_statusrationale"];

                    }
                },
                function (error) {
                    console.log(error.message);
                }
            );
            
            var recDetail = formContext.data.entity;
           
            recDetail.attributes.forEach(function (attribute, i) {
                if (fieldsToDisable.indexOf(attribute.getName()) > -1) {
                    var attributeToDisable = attribute.controls.get(0);
                    attributeToDisable.setDisabled(true);

                }
            });

        }
    }

}