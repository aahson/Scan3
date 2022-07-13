namespace Unify.SCAN.Incident {
    export class RibbonCommand {

        /**
         * Handles the 'Add Relevant People' button from the Ribbon Command for the Incident subgrid
         * @param parentCtrl the control which invoked this Javascript function
         */
        public static AddRelevantPeople(parentCtrl) {
            const personId = parentCtrl.getAttribute('hs_personid').getValue();
            if (!personId) {
                alert('Person Id is empty or blank.');
            };
            this.PreloadPeopleDetail(personId);
        }

        /**
         * Stores the ICMS Person results into session storage to be used by the html/js from Person Management
         * @param personId the ICMS Person Identifier
         */
        private static PreloadPeopleDetail(personId): void {
            const personSearchRequest = {
                PersonId: personId,
                getMetadata() {
                    return {
                        boundParameter: null,
                        parameterTypes: {
                            PersonId: {
                                typeName: 'Edm.String',
                                structuralProperty: 1
                            }
                        },
                        operationType: 0,
                        operationName: 'hs_PersonSearchById'
                    };
                }
            };

            Xrm.Utility.showProgressIndicator('Loading...');

            Xrm.WebApi.online.execute(personSearchRequest)
                .then((response: any) => {
                    if (response.ok) {
                        Promise.resolve(response.json()).then((j) => {
                            const ppl = JSON.parse(j.Response);
                            const pplS = JSON.stringify(ppl);
                            sessionStorage.setItem('personDetails', pplS);
                            Xrm.Utility.closeProgressIndicator();
                            this.OpenPopup();
                        });
                    }
                })
                .then((responseBody: any) => {
                    console.log("User Id: %s", responseBody.UserId);
                })
                .catch(error => {
                    console.log(error.message);
                    Xrm.Utility.closeProgressIndicator();
                });
        }

        /**
         * Opens pop up with the multiselect people option
         */
        private static OpenPopup() : void {
            const qs = 'param1=1'; // this is to prevent caching from EY?
            const pageInput = {
                pageType: 'webresource',
                webresourceName: 'hs_multiselectpeoplehhtml',
                data: encodeURIComponent(qs)
            } as any;

            const navigationOptions = {
                target: 2, // 2 is for opening the page as a dialog.
                width: 1000, // default is px. can be specified in % as well.
                height: 700, // default is px. can be specified in % as well.
                position: 1 // Specify 1 to open the dialog in centre; 2 to open the dialog on the side. Default is 1 (centre).
            } as any;

            sessionStorage.setItem("RecId", Xrm.Page.data.entity.getId().replace(/[{}]/g, ''));

            Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
                function success() {
                    // todo: this is wip
                    const createdEntityId = Xrm.Page.data.entity.getId().replace(/[{}]/g, '');
                    Xrm.Page.data.refresh(false).then(() => { });
                },
                function error(e) {
                    // Handle errors
                }
            );
        }
    }
}