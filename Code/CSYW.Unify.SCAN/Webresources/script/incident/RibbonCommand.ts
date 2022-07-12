namespace Unify.SCAN.Incident {
    export class RibbonCommand {
        public static AddRelevantPeople(parentCtrl) {
            var personId = parentCtrl.getAttribute("hs_personid").getValue();
            if (!personId) { alert("Person Id is empty or blank.") };
            //GetPersonDetails(personId, "hs_s159nrequest");
        }
    }      
}