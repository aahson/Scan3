namespace Unify.SCAN.Incident {
    export class RibbonCommand {

        /**
         * Handles the 'Add Relevant People' button from the Ribbon Command for the Incident subgrid
         * @param parentCtrl the control which invoked this Javascript function
         */
        public static AddRelevantPeople(primaryControl: Xrm.FormContext, selectedControl: Xrm.Controls.GridControl): void {
            const gridName = (selectedControl.getGrid() as any).controlName;
            const grid = primaryControl.getControl<Xrm.Controls.GridControl>(gridName)?.getGrid();
            const parentIncidentId = (Xrm.Page.data.entity.getId() as string).replace('{', '').replace('}', '');

            if (!!grid) {
                const selectedRows = grid.getSelectedRows();
                if (!!selectedRows && selectedRows.getLength() === 1) {

                    // since there should be one record, attempt to get grid data and obtain the ICMS Person Identifier
                    const selectedRecord = selectedRows.get(0)?.getData()?.getEntity();
                    if (!!selectedRecord) {
                        const personId = (selectedRecord as any).attributes?.getByName("hs_personid")?.getValue() as string;

                        // the shell / child case that encapsulates the existing subject child
                        const shellCaseId = selectedRecord.getId()?.replace('{', '').replace('}', '');

                        if (!!personId) {
                            this.PreloadPeopleDetail(personId, parentIncidentId, shellCaseId);
                        } else {
                            console.error('Unable to find the ICMS Person Id record on this grid row');
                        }
                    }
                } else if (selectedRows !== undefined && selectedRows !== null && selectedRows.getLength() > 1) {
                    console.error('You should not be able to select more than one row in the grid and perform this operation');
                } else {
                    // Open pop-up to perform a Person Search
                    this.OpenPopup(null, parentIncidentId, null);
                }
            }
        }

        /**
         * Handles the 'People Search' button that is invoked from the Main Incident Form's Ribbon Command 
         * @param primaryControl the control which invoked this Javascript function
         */
        public static PeopleSearch(primaryControl: Xrm.FormContext): void {
            const parentIncidentId = (primaryControl.data.entity.getId() as string).replace('{', '').replace('}', '');

            const firstName = primaryControl.getAttribute('hs_childfirstname')?.getValue();
            const lastName = primaryControl.getAttribute('hs_childsurname')?.getValue();
            const searchTermName = `${!!firstName ? firstName : ''} ${!!lastName ? lastName : ''}`.trim();
            const searchTermPersonId = primaryControl.getAttribute('hs_personid')?.getValue();
            let dob = primaryControl.getAttribute('hs_birthdate')?.getValue();
            let searchTermDateOfBirth = '';
            if (!!dob) {
                searchTermDateOfBirth = dob.toISOString();
            }

            const searchTermStreetAddress = primaryControl.getAttribute('hs_streetaddress')?.getValue();
            const searchTermSuburb = primaryControl.getAttribute('hs_suburbtown')?.getValue();
            const searchTermPostcode = primaryControl.getAttribute('hs_postcodetext')?.getValue();
            const gender = primaryControl.getAttribute('hs_genderreference')?.getValue();
            let searchTermGender = undefined;
            if (!!gender && gender.length > 0) {
                searchTermGender = gender[0].name;
            }

            const searchTermEstimatedAge = primaryControl.getAttribute('hs_estimatedage')?.getValue();

            const pageInput = {
                pageType: 'webresource',
                webresourceName: 'hs_peoplesearchhtml',
            } as any;

            const navigationOptions = {
                target: 2, // 2 is for opening the page as a dialog.
                width: 1000, // default is px. can be specified in % as well.
                height: 960, // min is 960 to allow 80px for nav bars
                position: 1 // Specify 1 to open the dialog in centre; 2 to open the dialog on the side. Default is 1 (centre).
            } as any;

            sessionStorage.setItem('recId', parentIncidentId);
            sessionStorage.setItem('SearchEntityType', 'hs_scan');
            sessionStorage.setItem('SearchMode', 'PopulatePortalReferral');
            sessionStorage.setItem('SearchTermName', searchTermName);
            sessionStorage.setItem('SearchTermPersonId', searchTermPersonId);
            sessionStorage.setItem('SearchTermDateOfBirth', searchTermDateOfBirth);
            sessionStorage.setItem('SearchTermStreetAddress', searchTermStreetAddress);
            sessionStorage.setItem('SearchTermSuburb', searchTermSuburb);
            sessionStorage.setItem('SearchTermPostcode', searchTermPostcode);
            sessionStorage.setItem('SearchTermGender', searchTermGender);
            sessionStorage.setItem('SearchTermEstimatedAge', searchTermEstimatedAge);

            Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
                () => {
                    sessionStorage.removeItem('recId');
                    sessionStorage.removeItem('SearchEntityType');
                    sessionStorage.removeItem('SearchMode');
                    sessionStorage.removeItem('SearchTermName');
                    sessionStorage.remoteItem('SearchTermPersonId');
                    sessionStorage.removeItem('SearchTermDateOfBirth');
                    sessionStorage.removeItem('SearchTermStreetAddress');
                    sessionStorage.removeItem('SearchTermSuburb');
                    sessionStorage.removeItem('SearchTermPostcode');
                    sessionStorage.removeItem('SearchTermGender');
                    sessionStorage.removeItem('SearchTermEstimatedAge');
                    Xrm.Page.data.refresh(false).then(() => { });
                },
                (e: Error) => {
                    console.error(e);
                }
            );
        }

        /**
         * Stores the ICMS Person results into session storage to be used by the html/js from Person Management
         * @param personId the ICMS Person Identifier
         * @param parentIncidentId the Incident Id of the parent Case
         * @param shellIncidentId the Incident Id of the child/shell Case
         */
        private static PreloadPeopleDetail(personId: string, parentIncidentId: string, shellIncidentId: string): void {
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
                                this.OpenPopup(personId, parentIncidentId, shellIncidentId);
                            });
                    }
                })
                .catch(error => {
                    console.error(error.message);
                    Xrm.Utility.closeProgressIndicator();
                });
        }

        /**
         * Open Popup to jump straight to Multi-Select (Add Participants) given identified Person ID, or perform a People Search.
         * @param personId person id, potentially null which controls which popup to open
         * @param parentIncidentId the Incident Id of the parent Case
         * @param shellIncidentId the Incident Id of the child/shell Case
         */
        private static OpenPopup(personId: string, parentIncidentId: string, shellIncidentId: string): void {
            if (!!personId && !!parentIncidentId) {
                this.OpenMultiSelect(parentIncidentId, shellIncidentId);
            } else if (!!parentIncidentId) {
                this.OpenPeopleSearch(parentIncidentId);
            }
        }

        /**
         * Opens up People Search
         * @param parentIncidentId the Incident Id of the parent Case
         */
        private static OpenPeopleSearch(parentIncidentId: string): void {
            const pageInput = {
                pageType: 'webresource',
                webresourceName: 'hs_peoplesearchhtml',
            } as any;

            const navigationOptions = {
                target: 2, // 2 is for opening the page as a dialog.
                width: 1000, // default is px. can be specified in % as well.
                height: 960, // min is 960 to allow 80px for nav bars
                position: 1 // Specify 1 to open the dialog in centre; 2 to open the dialog on the side. Default is 1 (centre).
            } as any;

            sessionStorage.setItem('recId', parentIncidentId);
            sessionStorage.setItem('SearchEntityType', 'hs_scan');

            Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
                () => {
                    sessionStorage.removeItem('recId');
                    sessionStorage.removeItem('SearchEntityType');
                    Xrm.Page.data.refresh(false).then(() => { });
                },
                (e: Error) => {
                    console.error(e);
                }
            );
        }

        /**
         * Opens pop up with the multiselect people option
         * @param parentIncidentId the Incident Id of the parent Case
         * @param shellIncidentId the Incident Id of the child/shell Case
         */
        private static OpenMultiSelect(parentIncidentId: string, shellIncidentId: string): void {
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

            sessionStorage.setItem("recId", parentIncidentId);
            sessionStorage.setItem("childRecId", shellIncidentId);
            sessionStorage.setItem('SearchEntityType', 'hs_scan');

            Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
                () => {
                    sessionStorage.removeItem('recId');
                    sessionStorage.removeItem('childRecId');
                    sessionStorage.removeItem('SearchEntityType');
                    Xrm.Page.data.refresh(false).then(() => { });
                },
                (e: Error) => {
                    console.error(e);
                }
            );
        }

        
        /**
         * Determine on an Incident form whether to show or hide the 'Person Search' ribbon command button
         * @param formContext the form context
         * @returns show/display the button as a boolean value
         */
        public static ShowPersonSearchRibbonCommand(formContext: Xrm.FormContext): boolean {
            const parentcaseid = formContext.getAttribute('parentcaseid')?.getValue();
            if (!!parentcaseid) {
                return true;
            } else {
                return false;
            }
        }
    }
}