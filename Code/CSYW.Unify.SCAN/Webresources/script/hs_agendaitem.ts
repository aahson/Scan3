namespace Unify.SCAN {
    export class AgendaItem {
        public static OnLoad(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();

            // See Bug 25541: SCAN - Meeting session dropdown doesn't filter by SCAN team
            Common.FilterMeetingSessionByTeam.Initialise(formContext, "hs_team", "hs_meetingsession");
            AgendaItem.SetChildParentCommentsRequirementLevel(executionContext);
            //On change events
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            hs_childparenttobeinformedofscanreferralcode.addOnChange((e) => AgendaItem.ClearChildParentCommentsandSetNotification(e));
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
         * Set Comments field requirement level based on the hs_childparenttobeinformedofscanreferralcode selected value
         * This function executes on OnLoad and OnChange of hs_childparenttobeinformedofscanreferralcode
         * @param executionContext
         */
        public static SetChildParentCommentsRequirementLevel(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_childparenttobeinformedofscanreferralcode");
            let hs_childparenttobeinformedcomments: Xrm.Controls.StringControl = formContext.getControl("hs_childparenttobeinformedcomments");
           //Yes or No make Comments field required
            if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170000
                || hs_childparenttobeinformedofscanreferralcode.getValue() === 741170001) { //Yes or NO

                hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("required");               

            } else {
                hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("none");
            }

        }

        /**
         * This function executes OnChange of hs_childparenttobeinformedofscanreferralcode
         * Clears Comments field and sets notification on  the field
         * @param executionContext
         */
        public static ClearChildParentCommentsandSetNotification(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_childparenttobeinformedofscanreferralcode: Xrm.Attributes.OptionSetAttribute = executionContext.getEventSource();
            let hs_childparenttobeinformedcomments: Xrm.Controls.StringControl = formContext.getControl("hs_childparenttobeinformedcomments");

            if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170000) { //Yes               
                //Set field notification
                hs_childparenttobeinformedcomments.addNotification({
                    messages: ['Who will be informed and by whom? Any restriction to information sharing?'],
                    notificationLevel: 'ERROR',
                    uniqueId: 'childparent_field_notify'
                });

                hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("required");            

            } else if (hs_childparenttobeinformedofscanreferralcode.getValue() === 741170001) { //No
                hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("required");
                //Set field notification
                hs_childparenttobeinformedcomments.addNotification({
                    messages: ['Why was the decision made not to inform the child / parent?'],
                    notificationLevel: 'ERROR',
                    uniqueId: 'childparent_field_notify'
                });
                hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("required");            
            } else {
                //Clear field notification
                hs_childparenttobeinformedcomments.clearNotification('childparent_field_notify');
                hs_childparenttobeinformedcomments.getAttribute().setRequiredLevel("none");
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
            } 

        }
    }
}