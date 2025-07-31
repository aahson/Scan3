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
            let hs_agendatype: Xrm.Attributes.OptionSetAttribute = formContext.getAttribute("hs_agendatype");
            hs_agendatype.addOnChange((e) => AgendaItem.SetVisibilities(e));
            this.SetVisibilities(executionContext);

            //57630 SCAN - SIT03/UAT - Hide the "Linked Appointment" field
            let hs_meeting: Xrm.Controls.LookupControl = formContext.getControl("hs_meeting");
            hs_meeting.setVisible(false);

            /*Bug  49777: This function checks whether the case referral criteria is "CCR Consult" 
            and removes "Case Planning Discussion" from the Agenda Type options.*/
            let isccrsel = this.isCCRConsult(executionContext);
            if (isccrsel == true) {
                this.hideAgendaTypeOptionIfCCRCosult(executionContext)
            }
        }

        /**
        * Bug  49777: This function checks whether the case referral criteria is equal to "CCR Consult".
        * @param executionContext
        */
        public static isCCRConsult(executionContext) {
            let formContext = executionContext.getFormContext();
            let casereferral = formContext.getAttribute("hs_case");
            let isCCRConsult = false;

            if (casereferral != null && casereferral.getValue() != null) {

                let casereferralId = casereferral.getValue()[0].id.replace("{", "").replace("}", "");
                var req = new XMLHttpRequest();
                var url = Xrm.Utility.getGlobalContext().getClientUrl() + "/api/data/v9.2/incidents(" + casereferralId + ")?$select=hs_referralcriteria";
                req.open("GET", url, false);
                req.setRequestHeader("OData-MaxVersion", "4.0");
                req.setRequestHeader("OData-Version", "4.0");
                req.setRequestHeader("Accept", "application/json");
                req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
                req.setRequestHeader("Prefer", "odata.include-annotations=*");

                req.onreadystatechange = function () {

                    if (this.readyState === 4) {
                        req.onreadystatechange = null;
                        if (this.status === 200) {
                            var results = JSON.parse(this.response);
                            if (results != null) {
                                if (results.hs_referralcriteria == 717710003) {
                                    return isCCRConsult = true;
                                }
                            }
                        }
                    }
                };
                req.send();
                return isCCRConsult;
            }
        }

        /**
         * Bug  49777: This function removes the "Case Planning Discussion" option from the Agenda Type field 
         * when the case referral criteria is set to "CCR Consult"
         * @param executionContext
         */
        public static hideAgendaTypeOptionIfCCRCosult(executionContext) {

            let formContext = executionContext.getFormContext();
            let agendatype = formContext.getControl("hs_agendatype");
            if (agendatype) {
                agendatype.removeOption(717710008);
            }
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

        /**
      * This function executes on new Recommendation 
      * Opens QuickCreate of Recommendation
      * @param executionContext
      */

        public static OnCreateRecommendation(primaryControl) {

            var entityFormOptions = {};
            entityFormOptions['entityName'] = 'hs_recommendation';
            entityFormOptions['useQuickCreateForm'] = true;
            var formParameters = {};
            var formContext = primaryControl;
            var parentCase = formContext.getAttribute("hs_case").getValue();
            var agendaItem = formContext.data.entity.getEntityReference();

            if (parentCase != null) {
                formParameters["hs_case"] = parentCase;
            }
            if (agendaItem != null) {
                formParameters["hs_originatingagendaitem"] = agendaItem;
            }
            Xrm.Navigation.openForm(entityFormOptions, formParameters).then(
                function (success) { },
                function (error) {
                    Unify.SCAN.Common.Helpers.OpenAlertDialog("Error", error.message)
                });
        }

        /**
        * This function executes on new Recommendation 
        * Opens QuickCreate of Recommendation
        * @param executionContext
        */

        static OnCreateRecommendationDetail(primaryControl) {
            var entityFormOptions = {};
            entityFormOptions['entityName'] = 'hs_recommendationdetail';
            entityFormOptions['useQuickCreateForm'] = true;

            var formParameters = {};
            var formContext = primaryControl;
            var parentCase = formContext.getAttribute("hs_case").getValue();
            var agendaItem = formContext.data.entity.getEntityReference();

            if (parentCase != null) {
                formParameters["hs_case"] = parentCase;
            }
            if (agendaItem != null) {
                formParameters["hs_agendaitem"] = agendaItem;
            }
            Xrm.Navigation.openForm(entityFormOptions, formParameters).then(function (success) { }, function (error) { console.log(error.message); });
        }


        /**
       * User Story 26234: This function checks status of parent recommendation 
       * and warns user if status change is risky
       * @param executionContext
       */

        static CompareStatusOfRecommendation(executionContext) {
            var fieldsToDisable;
            var formContext = executionContext.getFormContext();
            var recommendation = formContext.getAttribute("hs_recommendation");
            var recId = recommendation.getValue()[0].id.slice(1, -1);
            var meetingMinutesStatus = parent.Xrm.Page.getAttribute("hs_meetingminutesstatus").getValue();

            if (meetingMinutesStatus === 717710002)//Finalized Minutes
            {
                fieldsToDisable = ["hs_recommendation", "hs_responsibleagencies",
                    "hs_detail", "hs_status", "hs_statusrationale"];
            }
            else {
                fieldsToDisable = ["hs_recommendation", "hs_responsibleagencies"];
            }
            var recDetail = formContext.data.entity;
            recDetail.attributes.forEach(function (attribute, i) {
                if (fieldsToDisable.indexOf(attribute.getName()) > -1) {
                    var attributeToDisable = attribute.controls.get(0);
                    attributeToDisable.setDisabled(true);
                }
            });
            Xrm.WebApi.online.retrieveRecord("hs_recommendation", recId, "?$select=statuscode").then(function success(result) {

                var statuscode = result["statuscode"];
                var statuscode_formatted = result["statuscode@OData.Community.Display.V1.FormattedValue"];
                if (statuscode === 717710002 ||
                    statuscode === 717710003 || statuscode === 717710004) {
                    var confirmationMessage = "This recommendation has been marked as '" + statuscode_formatted + "' in either" +
                        " this or another agenda item.";
                    var alertStrings = {
                        confirmButtonLabel: "Ok",
                        text: confirmationMessage,
                        title: "Warning"
                    };
                    var alertOptions = { height: 120, width: 260 };
                    Xrm.Navigation.openAlertDialog(alertStrings, alertOptions).then(function (success) {
                        console.log("Warning presented to user.");
                    }, function (error) {
                        console.log(error.message);
                    });
                }
            }, function (error) {
                console.log(error.message);
            });
        }

        static HideAddRecommendationButton(executionContext) {
            const formContext = executionContext;
            const state = (formContext.getAttribute("hs_meetingminutesstatus") != null) ?
                formContext.getAttribute("hs_meetingminutesstatus").getValue() : null;
            if (state === 717710002) {
                return false;
            }
        }

        public static SetVisibilities(executionContext) {

            const formContext = executionContext.getFormContext();

            const type = (formContext.getAttribute("hs_agendatype") != null) ?
                formContext.getAttribute("hs_agendatype").getValue() : null;


            const CASEPLANNINGDISCUSSION = 717710008;
            const BUSINESSMEETING = 717710005;
            const SESSIONBREAK = 717710006;

            this.setTabVisibility(formContext, "tab_3", true);
            this.setTabVisibility(formContext, "tab_information_forms", true);
            this.setTabVisibility(formContext, "meeting_minutes", true);
            this.setTabVisibility(formContext, "tablist-tab_related3b554255-7717-4d17-bb7f-9936fb1e75ca", true);

            this.setSectionVisibility(formContext, "general", "CaseInformationSection", true);
            this.setSectionVisibility(formContext, "general", "SubjectChildrenSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "DiscussionSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "meeting_minutes_section_13", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "ActionItems", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "escalation", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "ConditionsSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "DepartureSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "ContactParentSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "OutcomeSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "AgencyResponseSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "DiscussionPoints", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "RecommendationSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "planningdiscussion", true);
            this.setSectionVisibility(formContext, "general", "{24d60563-4223-4555-b73f-ab13863c3a13}_section_6", true);

            /*
           * BUG 68871
           * SCAN | Agenda Type as 'Business Meetings' has additional meeting minutes fields which are not to be displayed for it
           * */
            this.setSectionVisibility(formContext, "meeting_minutes", "CulturalResponsivenessSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "SafetyProtectiveFactorsSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "HistoricSection", true);
            this.setSectionVisibility(formContext, "meeting_minutes", "OtherrelevantInformationSection", true);

            if (type === CASEPLANNINGDISCUSSION) {
                this.setSectionVisibility(formContext, "meeting_minutes", "RecommendationSection", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "DiscussionPoints", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "ActionItems", false);
            }
            else if (type === BUSINESSMEETING) {

                this.setSectionVisibility(formContext, "general", "CaseInformationSection", false);
                this.setSectionVisibility(formContext, "general", "SubjectChildrenSection", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "DiscussionSection", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "meeting_minutes_section_13", false);
                //# 56006SCAN - Escalation, Subject Child, and Case Information section is displayed on business meeting agenda item
                this.setSectionVisibility(formContext, "meeting_minutes", "escalation", false);

                this.setSectionVisibility(formContext, "meeting_minutes", "ConditionsSection", false); //Conditions Section

                this.setSectionVisibility(formContext, "meeting_minutes", "DepartureSection", false);

                this.setSectionVisibility(formContext, "meeting_minutes", "ContactParentSection", false); //Contact Parent Section
                this.setSectionVisibility(formContext, "meeting_minutes", "OutcomeSection", false); //Outcomes Section

                /*    
                * BUG 56983
                * Combining logic for types Business Meeting and Case Planning discussion
                */
                this.setSectionVisibility(formContext, "meeting_minutes", "RecommendationSection", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "planningdiscussion", false);
                this.setTabVisibility(formContext, "tab_information_forms", false);

                /*
                 * BUG 68871
                 * SCAN | Agenda Type as 'Business Meetings' has additional meeting minutes fields which are not to be displayed for it
                 * */
                this.setSectionVisibility(formContext, "meeting_minutes", "CulturalResponsivenessSection", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "SafetyProtectiveFactorsSection", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "HistoricSection", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "OtherrelevantInformationSection", false);

            }
            else if (type === SESSIONBREAK) {
                this.setTabVisibility(formContext, "tab_3", false);
                this.setTabVisibility(formContext, "tab_information_forms", false);
                this.setTabVisibility(formContext, "meeting_minutes", false);
                this.setTabVisibility(formContext, "tablist-tab_related3b554255-7717-4d17-bb7f-9936fb1e75ca", false);
                this.setSectionVisibility(formContext, "general", "CaseInformationSection", false);
                this.setSectionVisibility(formContext, "general", "SubjectChildrenSection", false);
                this.setSectionVisibility(formContext, "general", "{24d60563-4223-4555-b73f-ab13863c3a13}_section_6", false);

            }
            else {

                this.setSectionVisibility(formContext, "meeting_minutes", "DiscussionPoints", false); //Business Meeting Section
                this.setSectionVisibility(formContext, "meeting_minutes", "planningdiscussion", false);
                this.setSectionVisibility(formContext, "meeting_minutes", "ActionItems", false);
            }

            // If we have an existing CRMID and if the Agenda Item Type is Session Break, do not allow it to be changed
            // unless this person has an Administrator or a SCAN Coordinator role. They are allowed to change the agenda item type.
            const CRMID = formContext.data.entity.getId();
            if (!!CRMID && !this.isUserBelongsToSCANTeam()) {
                var agendaTypeControl = formContext.getControl("hs_agendatype");
                if (!!agendaTypeControl && agendaTypeControl.getAttribute() !== null) {
                    agendaTypeControl.setDisabled(true);
                }
            }
        }

        private static isAdminOrCoordinator() {
            var roles = Xrm.Utility.getGlobalContext().userSettings.roles;
            var response = false;
            if (roles === null)
                return response;
            roles.forEach(function (item) {
                if (item.name.toLowerCase() == "system administrator" ||
                    item.name.toLowerCase() == "_scan - administrator" ||
                    item.name.toLowerCase() == "_scan - coordinator") {
                    response = true;
                }
            });
            return response;
        }

        private static setSectionVisibility(formContext, tabId, sectionId, vis) {
            let tabObject = formContext.ui.tabs.get(tabId);
            if (!tabObject) return;
            let section = tabObject.sections.get(sectionId);
            if (!!section) section.setVisible(vis);
        }

        private static setTabVisibility(formContext, tabName, vis): void {
            var tabObj = formContext.ui.tabs.get(tabName);
            if (!!tabObj) tabObj.setVisible(vis);
        }

        //US37957 - Hide the +New Attendance button from sub-grid based on the entity
        //This method is being used in the Enable Rule in Ribbon
        private static hideNewAttendanceButtonForNonAdmins(formContext) {

            var entityName = formContext.data.entity.getEntityName();

            if (!this.isUserBelongsToSCANTeam() && entityName === "hs_agendaitem") {
                return false;
            } else if (!this.isUserBelongsToSCANTeam() && entityName === "hs_informationrecord") {
                return true;
            } else if (!this.isUserBelongsToSCANTeam() && entityName === "incident") {
                let caseStatus = formContext.getAttribute("statuscode").getValue();
                if (caseStatus === 1 || caseStatus === 717710018 || caseStatus === 717710011) {
                    return false;
                } else {
                    return true;
                }
            }

        }

        //US37957 - Hide the +New Subject Child button from sub-grid based on the entity
        //This method is being used in the Enable Rule in Ribbon
        private static hideAddNewSubjectChildButtonForNonAdmins(formContext) {
            var entityName = formContext.data.entity.getEntityName();
            //strangely formContext return incident as PrimaryControl for all the entity. This block will cater for entities other than Incident.
            if (!this.isUserBelongsToSCANTeam() && formContext.getAttribute("statuscode") === null) {
                return false;
            } else if (!this.isUserBelongsToSCANTeam() && entityName === "incident") {
                let caseStatus = formContext.getAttribute("statuscode").getValue();
                if (caseStatus === 1 || caseStatus === 717710018 || caseStatus === 717710011) {
                    return false;
                } else {
                    return true;
                }
            }
        }

        //US 131868, 132653, 132655 - Check the Team Type value of the Team record for the logged in user
        //Only users belongs to the Teams where "Team Type = SCAN" will consider as Admin/Coordicator
        private static isUserBelongsToSCANTeam() {

            var currentUserId = Xrm.Utility.getGlobalContext().userSettings.userId;
            currentUserId = currentUserId.replace("{", "").replace("}", "");
            var isScanTeam = false;

            var req = new XMLHttpRequest();
            req.open("GET", Xrm.Utility.getGlobalContext().getClientUrl() + "/api/data/v9.2/systemusers(" + currentUserId + ")?$expand=teammembership_association($select=name,_hs_teamtype_value)", false);
            req.setRequestHeader("OData-MaxVersion", "4.0");
            req.setRequestHeader("OData-Version", "4.0");
            req.setRequestHeader("Accept", "application/json");
            req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            req.setRequestHeader("Prefer", "odata.include-annotations=\"*\"");
            req.onreadystatechange = function () {
                if (this.readyState === 4) {
                    req.onreadystatechange = null;
                    if (this.status === 200) {
                        var results = JSON.parse(this.response);
                        var teamResults = results.teammembership_association;
                        for (var tm of teamResults) {                            
                            var teamType = tm["_hs_teamtype_value@OData.Community.Display.V1.FormattedValue"];

                            if (teamType == "SCAN") {
                                isScanTeam = true;

                            }

                        }
                        return isScanTeam;
                    }
                }

            };
            req.send();
            return isScanTeam;
        }
    }
}