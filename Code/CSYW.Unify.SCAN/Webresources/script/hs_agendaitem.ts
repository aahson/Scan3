namespace Unify.SCAN {
    export class AgendaItem {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // See Bug 25541: SCAN - Meeting session dropdown doesn't filter by SCAN team
            Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_team", "hs_meetingsession");
            
            //On change events
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            hs_childparenttobeinformedofscanreferralcode.addOnChange((e) => AgendaItem.SetChildParentCommentsNotification(e));
            let hs_childparenttobeinformedcomments: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedcomments");
            hs_childparenttobeinformedcomments.addOnChange((e) => AgendaItem.ClearNotification(e));
        }

        /**
         * 
         * @param formContext
         */
        public static OnRecordSelectAttendance(executionContext) {

            let formContext: Xrm.FormContext = executionContext.getFormContext();
            var currentEntity = formContext.data.entity;

            //let hs_statusdetail = currentEntity.attributes.get(a => a.getName() == "hs_statusdetail");
            //put logic in here
        }

        /**
         * This function executes OnChange of hs_childparenttobeinformedofscanreferralcode
         * Sets notification on  the field
         * @param executionContext
         */
        public static SetChildParentCommentsNotification(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            let hs_childparenttobeinformedcomments: Xrm.Controls.StringControl = formContext.getControl("hs_childparenttobeinformedcomments");

            if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170000) { //Yes               
                //Set field notification
                hs_childparenttobeinformedcomments.addNotification({
                    messages: ['Who will be informed and by whom? Any restriction to information sharing?'],
                    notificationLevel: 'ERROR',
                    uniqueId: 'childparent_field_notify'
                });

                //hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("required");            

            } else if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170001) { //No                
                //Set field notification
                hs_childparenttobeinformedcomments.addNotification({
                    messages: ['Why was the decision made not to inform the child/parent?'],
                    notificationLevel: 'ERROR',
                    uniqueId: 'childparent_field_notify'
                });
                //hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("required");            
            } else {
                //Clear field notification
                hs_childparenttobeinformedcomments.clearNotification('childparent_field_notify');
                //hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("none");
            }
        }

        /**
         * This function executes OnChange of hs_childparenttobeinformedcomments
         * Clears notification on the Comments field
         * @param executionContext
         */
        public static ClearNotification(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_childparenttobeinformedcomments: Xrm.Controls.StringControl = formContext.getControl("hs_childparenttobeinformedcomments");           

            //Commenst field contains data clear notification
            if (hs_childparenttobeinformedcomments.getAttribute().getValue()) {
                hs_childparenttobeinformedcomments.clearNotification('childparent_field_notify');
            } else {
                AgendaItem.SetChildParentCommentsNotification(executionContext);
            }

        }
    }
}