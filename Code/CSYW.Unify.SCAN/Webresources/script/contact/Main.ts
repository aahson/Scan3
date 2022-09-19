namespace Unify.SCAN.Person {

    /**
     * Used on the Main form for SCAN Person
     */
    export class Main {
        public static OnLoad(eventContext: Xrm.Events.EventContext): void {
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

            const formContext = eventContext.getFormContext();
            this.HideDetailsAndPortalTab(formContext);
            this.HideGeneralInformationSection(formContext);
            this.HideAttachmentsSection(formContext);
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
         * Navigate to the new form referral form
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

        /**
        * Hide the 'General Information' section (contains 'First Name', 'Last Name', 'Preferred Name', 'Person Category') based on the selected 'Person Category' value.
        * If the value is 'Client' then hide the section. 
        * @param formContext
        */
        private static HideGeneralInformationSection(formContext: Xrm.FormContext) {
            const selectedPersonCategories: Array<any> = formContext.getAttribute('hs_personcategory')?.getValue();
            if (!!selectedPersonCategories) {
                const selectedPersonCategory: string = selectedPersonCategories.length > 0 ? selectedPersonCategories[0].id.toLowerCase() : null;
                const clientPersonCategoryGuid = '{626cab29-9b6d-ea11-a811-000d3ad1972a}';

                if (selectedPersonCategory === clientPersonCategoryGuid) {
                    const summaryTab = formContext.ui.tabs.get("SUMMARY_TAB");
                    if (!!summaryTab) {
                        const personDetailsSection: Xrm.Controls.Section = summaryTab.sections.get('CONTACT_INFORMATION');
                        if (!!personDetailsSection) {
                            personDetailsSection.setVisible(false);
                        }
                    }
                }
            }
        }

        /**
         * Hide the 'Portal' and 'Details' tab if the person category is 'Client'
         * @param formContext the form context
         */
        private static HideDetailsAndPortalTab(formContext: Xrm.FormContext) {
            const selectedPersonCategories: Array<any> = formContext.getAttribute('hs_personcategory')?.getValue();
            if (!!selectedPersonCategories) {
                const selectedPersonCategory: string = selectedPersonCategories.length > 0 ? selectedPersonCategories[0].id.toLowerCase() : null;
                const clientPersonCategoryGuid = '{626cab29-9b6d-ea11-a811-000d3ad1972a}';

                if (selectedPersonCategory === clientPersonCategoryGuid) {
                    const detailsTab = formContext.ui.tabs.get("DETAILS_TAB");
                    if (!!detailsTab) {
                        detailsTab.setVisible(false);
                    }

                    const portalTab = formContext.ui.tabs.get("tab_13"); // yeah i know, poorly named
                    if (!!portalTab) {
                        portalTab.setVisible(false);
                    }
                }
            }
        }

        /**
         * Hide 'Attachments' section if the person category is 'Client'
         * @param formContext the form context
         */
        private static HideAttachmentsSection(formContext: Xrm.FormContext) {
            const selectedPersonCategories: Array<any> = formContext.getAttribute('hs_personcategory')?.getValue();
            if (!!selectedPersonCategories) {
                const selectedPersonCategory: string = selectedPersonCategories.length > 0 ? selectedPersonCategories[0].id.toLowerCase() : null;
                const clientPersonCategoryGuid = '{626cab29-9b6d-ea11-a811-000d3ad1972a}';

                if (selectedPersonCategory === clientPersonCategoryGuid) {
                    const summaryTab = formContext.ui.tabs.get("SUMMARY_TAB");
                    if (!!summaryTab) {
                        const attachmentsSection: Xrm.Controls.Section = summaryTab.sections.get('SUMMARY_TAB_SECTION_ATTACHMENTS');
                        if (!!attachmentsSection) {
                            attachmentsSection.setVisible(false);
                        }
                    }
                }
            }
        }
    }
}