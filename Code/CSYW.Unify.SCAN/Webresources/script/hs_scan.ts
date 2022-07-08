import * as agencyResponse from "./hs_agencyresponse";
import * as case_scan from "./case_scan";
import * as contact from "./contact";
import * as agendaItem from "./hs_agendaitem";
import * as powerApps from "./hs_powerapps";
import * as incident from "./incident";
import * as attendance from "./hs_attendance";
import * as conditionsAddressed from "./hs_conditionsaddressed";
import * as outcome from "./hs_outcome";

export default {
    ...contact,
    ...attendance,
    ...conditionsAddressed,
    ...incident,
    ...outcome,

    ...case_scan,
    ...agencyResponse,
    ...agendaItem,
    ...powerApps
};

