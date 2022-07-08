export namespace Unify.SCAN {
    export class AgencyResponse {
        public static OnLoad(executionContext) {  
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            let hs_respondingagency: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_respondingagency");
            this.SetDefaultAgencyToDCSYW(executionContext);
            this.SetDCSYWUserFiedlVisibility(executionContext);
            //OnChange events
            hs_respondingagency.addOnChange((e) => this.SetRespondingFieldsVisibility(e));
        }

        /**
         * See Bug 28244: Default Agency to DCSYW on create
         * @param e 
         */
        private static SetDefaultAgencyToDCSYW(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            //Check form type is create
            if (formContext.ui.getFormType() === 1) {
                let hs_respondingagency: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_respondingagency");
                let hs_respondingagencymember: Xrm.Controls.LookupControl = formContext.getControl("hs_respondingagencymember");
                let hs_respondingdcsywuserid: Xrm.Controls.LookupControl = formContext.getControl("hs_respondingdcsywuserid");

                Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_key eq 'DCSYW_Organisation_Id')").then(
                    function success(result) {
                        if (result.entities.length > 0) {
                            let agencyLookup = new Array();
                            agencyLookup[0] = new Object();
                            agencyLookup[0].id = result.entities[0].hs_value;
                            agencyLookup[0].name = "Department of Child Safety, Youth and Women";
                            agencyLookup[0].entityType = "account";

                            hs_respondingagency.setValue(agencyLookup);
                            hs_respondingagencymember.setVisible(false);
                            hs_respondingdcsywuserid.setVisible(true);
                            //Set to current user
                            let userSettings: Xrm.UserSettings = Xrm.Utility.getGlobalContext().userSettings;
                            let currentUserLookup = new Array();
                            currentUserLookup[0] = new Object();
                            currentUserLookup[0].id = userSettings.userId;
                            currentUserLookup[0].name = userSettings.userName;
                            currentUserLookup[0].entityType = "systemuser";
                            hs_respondingdcsywuserid.getAttribute().setValue(currentUserLookup);
                        }
                    },
                    function (error) {
                        console.log(error.message);
                    }
                );
            }
        }

        /**
         * On change of Responding Agency set Agency Member and DCSYW User fields visibility and values
         * @param e
         */
        private static SetRespondingFieldsVisibility(e) {
            let formContext: Xrm.FormContext = e.getFormContext();
            let hs_respondingagency: Xrm.Attributes.LookupAttribute = formContext.getAttribute("hs_respondingagency");
            let hs_respondingagencymember: Xrm.Controls.LookupControl = formContext.getControl("hs_respondingagencymember");
            let hs_respondingdcsywuserid: Xrm.Controls.LookupControl = formContext.getControl("hs_respondingdcsywuserid");           
            if (hs_respondingagency.getValue() && hs_respondingagency.getValue().length != 0) {
                Xrm.WebApi.retrieveMultipleRecords("hs_parameter", "?$select=hs_value&$filter= (hs_key eq 'DCSYW_Organisation_Id')").then(
                    function success(result) {
                        if (result.entities.length > 0) {
                            if (hs_respondingagency.getValue()[0].id.toLowerCase().replace("{", "").replace("}", "") === result.entities[0].hs_value) {
                                hs_respondingagencymember.setVisible(false);
                                hs_respondingagencymember.getAttribute().setValue(null);
                                hs_respondingdcsywuserid.setVisible(true);
                                //Set to current user
                                let userSettings: Xrm.UserSettings = Xrm.Utility.getGlobalContext().userSettings;
                                let currentUserLookup = new Array();
                                currentUserLookup[0] = new Object();
                                currentUserLookup[0].id = userSettings.userId;
                                currentUserLookup[0].name = userSettings.userName;
                                currentUserLookup[0].entityType = "systemuser";
                                hs_respondingdcsywuserid.getAttribute().setValue(currentUserLookup);
                            } else {
                                hs_respondingagencymember.setVisible(true);
                                hs_respondingdcsywuserid.setVisible(false);
                                hs_respondingdcsywuserid.getAttribute().setValue(null);
                            }
                        }
                    },
                    function (error) {
                        console.log(error.message);
                    }
                );
            } else {
                hs_respondingagencymember.setVisible(true);
                hs_respondingdcsywuserid.setVisible(false);
                hs_respondingdcsywuserid.getAttribute().setValue(null);
            }
        }

        /**
         * On load of the record if not Create form set DCSYW User fiedl visibility
         * @param executionContext
         */
        private static SetDCSYWUserFiedlVisibility(executionContext) {
            let formContext: Xrm.FormContext = executionContext.getFormContext();
            //Only run this function if form is not create
            if (formContext.ui.getFormType() !== 1) {
                let hs_respondingagencymember: Xrm.Controls.LookupControl = formContext.getControl("hs_respondingagencymember");
                let hs_respondingdcsywuserid: Xrm.Controls.LookupControl = formContext.getControl("hs_respondingdcsywuserid");

                if (hs_respondingdcsywuserid.getAttribute().getValue() && hs_respondingdcsywuserid.getAttribute().getValue().length != 0) {
                    hs_respondingagencymember.setVisible(false);
                    hs_respondingdcsywuserid.setVisible(true);
                } else {
                    hs_respondingagencymember.setVisible(true);
                    hs_respondingdcsywuserid.setVisible(false);
                }
            }
        }
    }
}