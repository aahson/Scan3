export namespace Unify.SCAN.Person {

        /**
         * Used on the Main form for SCAN Person
         */
        export class Main {
            public static OnLoad(executionContext: Xrm.Events.EventContext) {
                let formContext = executionContext.getFormContext();
                document.addEventListener('create-referral', (e) => console.log((e as any).detail.referralType));

            }
        }
}
