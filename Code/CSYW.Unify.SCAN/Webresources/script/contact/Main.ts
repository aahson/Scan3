namespace Unify.SCAN.Person {

    /**
     * Used on the Main form for SCAN Person
     */
    export class Main {
        public static OnLoad(_: Xrm.Events.EventContext): void {
            document.addEventListener('create-referral', (e) => {
                const referralType = (e as any).detail.referralType;
                const control = (e as any).detail.control;
                sessionStorage.removeItem("personDetails");

                if (referralType === 'hs_scan') {
                    const personId: string = control.getAttribute("hs_personid").getValue();
                    if (!personId) { alert("Person Id is empty or blank.") };
                    Main.GetPersonDetails(personId);
                }
            });
        }

        /**
         * Get the Person Details from ICMS
         * @param personId The ICMS Person's unique identifier value
         */
        private static GetPersonDetails(personId: string): void {
            Xrm.Utility.showProgressIndicator("Loading...");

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
            } as any;

            Xrm.WebApi.online.execute(personSearchRequest)
                .then((response: Xrm.ExecuteResponse) => {
                    if (response.ok) {
                        Promise.resolve(response.json()).then((responseJson) => {
                            const personDetails = JSON.parse(responseJson?.Response);
                            if (!!personDetails) {
                                Main.NavigateToNewReferralForm(personDetails);
                            }
                            Xrm.Utility.closeProgressIndicator();
                        });
                    }
                })
                .catch((error: Xrm.ErrorResponse) => {
                    Xrm.Utility.alertDialog(error.message, () => { });
                    Xrm.Utility.closeProgressIndicator();
                });
        }

        /**
         * 
         * @param personDetails Serialised Person Details object from ICMS
         */
        private static NavigateToNewReferralForm(personDetails: any) {
            if (!!personDetails) {
                sessionStorage['personDetails'] = JSON.stringify(personDetails);
            }

            const entityFormOptions = {
                entityName: 'incident',
                formId: '7f468b03-a96e-ea11-a811-000d3acacf4a' // Team Referral Form; todo: move this to constants?
            };

            Xrm.Navigation.openForm(entityFormOptions).then((_) => {

            }, error => {
                console.error(error);
            });

            Xrm.Utility.closeProgressIndicator();
        }
    }
}