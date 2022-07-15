namespace Unify.SCAN.Incident {
    export class RibbonCommand {

        /**
         * Handles the 'Add Relevant People' button from the Ribbon Command for the Incident subgrid
         * @param parentCtrl the control which invoked this Javascript function
         */
        public static AddRelevantPeople(primaryControl: Xrm.FormContext, selectedControl: Xrm.Controls.GridControl) {
            const gridName = (selectedControl.getGrid() as any).controlName;
            const grid = primaryControl.getControl<Xrm.Controls.GridControl>(gridName)?.getGrid();

            if (grid !== undefined && grid !== null) {
                const selectedRows = grid.getSelectedRows();
                if (selectedRows !== undefined && selectedRows !== null && selectedRows.getLength() === 1) {

                    // since there should be one record, attempt to get grid data and obtain the ICMS Person Identifier
                    const selectedRecord = selectedRows.get(0)?.getData()?.getEntity();
                    if (selectedRecord !== undefined && selectedRecord !== null) {
                        const personId = (selectedRecord as any).attributes?.getByName("hs_personid")?.getValue() as string;
                        if (!!personId) {
                            this.PreloadPeopleDetail(personId);
                        } else {
                            console.error("Unable to find the ICMS Person Id record on this grid row");
                        }
                    }
                } else if (selectedRows !== undefined && selectedRows !== null && selectedRows.getLength() > 1){
                    console.error('You should not be able to select more than one row in the grid and perform this operation');
                } else {
                    // Open pop-up to perform a Person Search
                    this.OpenPopup(null);
                }
            }
        }

        /**
         * Stores the ICMS Person results into session storage to be used by the html/js from Person Management
         * @param personId the ICMS Person Identifier
         */
        private static PreloadPeopleDetail(personId: string): void {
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
                .then((response: Xrm.ExecuteResponse) => {
                    if (response.ok) {
                        Promise.resolve(response.json())
                            .then((executeResponse: any) => {
                                const jsonResponse = JSON.parse(executeResponse.Response);
                                const personDetails = JSON.stringify(jsonResponse);
                                sessionStorage.setItem('personDetails', personDetails);
                                Xrm.Utility.closeProgressIndicator();
                                this.OpenPopup(personId);
                            });
                    }
                })
                .catch(error => {
                    console.log(error.message);
                    Xrm.Utility.closeProgressIndicator();
                });
        }

        /**
         * Open Popup to jump straight to Multi-Select (Add Participants) given identified Person ID, or perform a People Search.
         * @param personId person id, potentially null which controls which popup to open
         */
        private static OpenPopup(personId: string) : void {
            if (!!personId) {
                this.OpenMultiSelect(personId);
            } else {
                this.OpenPeopleSearch();
            }
        }

        /**
         * Opens up People Search
         */
        private static OpenPeopleSearch() {
            const qs = 'param1=1'; // this is to prevent caching from EY?
            const pageInput = {
                pageType: 'webresource',
                webresourceName: 'hs_peoplesearchhtml',
                data: encodeURIComponent(qs)
            } as any;

            const navigationOptions = {
                target: 2, // 2 is for opening the page as a dialog.
                width: 1000, // default is px. can be specified in % as well.
                height: 960, // min is 960 to allow 80px for nav bars
                position: 1 // Specify 1 to open the dialog in centre; 2 to open the dialog on the side. Default is 1 (centre).
            } as any;

            sessionStorage.setItem('SearchEntityType', 'hs_scan');

            Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
                function success() {
                    sessionStorage.removeItem('SearchEntityType');
                    Xrm.Page.data.refresh(false).then(() => { });
                },
                function error(e) {
                    console.error(e);
                }
            );
        }

        /**
         * Opens pop up with the multiselect people option
         */
        private static OpenMultiSelect(personId: string) {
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

            sessionStorage.setItem("RecId", personId);
            sessionStorage.setItem('SearchEntityType', 'hs_scan');

            Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
                function success() {
                    sessionStorage.removeItem('SearchEntityType');
                    Xrm.Page.data.refresh(false).then(() => { });
                },
                function error(e) {
                    console.error(e);
                }
            );
        }
    }
}