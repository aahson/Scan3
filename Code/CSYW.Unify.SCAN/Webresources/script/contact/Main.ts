namespace Unify.SCAN.Person {

    /**
     * Used on the Main form for SCAN Person
     */
    export class Main {
        public static OnLoad(_: Xrm.Events.EventContext): void {
            document.addEventListener('create-referral', (e) => {
                const referralType = (e as any).detail.referralType;
                const control = (e as any).detail.control;
                
                if (referralType === 'hs_scan') {
                    const personId = control.getAttribute("hs_personid").getValue();
                    if (!personId) { alert("Person Id is empty or blank.") };
                    Main.GetPersonDetails(personId, referralType);
                }
            });
        }

        private static GetPersonDetails(personId: string, entityName: string): void {
            let parameters = {} as any;
            parameters.PersonId = personId;
            parent.Xrm.Utility.showProgressIndicator("Loading...");
            var req = new XMLHttpRequest();
            req.open("POST", parent.Xrm.Page.context.getClientUrl() + "/api/data/v9.1/hs_PersonSearchById", true);
            req.setRequestHeader("OData-MaxVersion", "4.0");
            req.setRequestHeader("OData-Version", "4.0");
            req.setRequestHeader("Accept", "application/json");
            req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            req.onreadystatechange = function () {
                if (this.readyState === 4) {
                    req.onreadystatechange = null;
                    if (this.status === 200) {
                        var results = JSON.parse(this.response);
                        var personDetails = JSON.parse(results.Response);
                        Main.AddPersonDetails(personDetails);
                    } else {
                        parent.Xrm.Utility.alertDialog(this.statusText, () => {});
                    }
                }
            }; 
            req.send(JSON.stringify(parameters));
        }

        private static AddPersonDetails(personDetails) {
            if (personDetails) {
                var json;
                var parameters = {} as any;
                parameters.persondetails = JSON.stringify(personDetails);
                parameters.actionParams = "";

                var req = new XMLHttpRequest();
                req.open("POST", parent.Xrm.Page.context.getClientUrl() + "/api/data/v9.1/hs_AddPersonDetailsToUnify", true);
                req.setRequestHeader("OData-MaxVersion", "4.0");
                req.setRequestHeader("OData-Version", "4.0");
                req.setRequestHeader("Accept", "application/json");
                req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
                req.onreadystatechange = function () {
                    if (this.readyState === 4) { 

                        req.onreadystatechange = null;
                        if (this.status === 200) {
                            var results = JSON.parse(this.response);
                            json = results.response;
                            sessionStorage["personDetail"] = json;
                            parent.Xrm.Utility.closeProgressIndicator();

                            const entityFormOptions = {};
                            entityFormOptions["entityName"] = "incident";
                            entityFormOptions["formId"] = '7f468b03-a96e-ea11-a811-000d3acacf4a';

                            Xrm.Navigation.openForm(entityFormOptions).then(success => {
                                console.log(success);
                            }, error => {
                                console.log(error);
                            });

                        } else {
                            parent.Xrm.Utility.closeProgressIndicator();
                            parent.Xrm.Utility.alertDialog(`Error occurred. Please contact system administrator: ${this.statusText}`, () => {});

                        }
                    }
                    parent.Xrm.Utility.closeProgressIndicator();
                };
                req.send(JSON.stringify(parameters));
            }
        }
    }
}