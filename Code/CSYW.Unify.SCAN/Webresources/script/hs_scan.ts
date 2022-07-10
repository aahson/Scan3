// import * as agencyResponse from './hs_agencyresponse';
// import { Unify as Unify } from './case_scan';
import * as caseScan from './case_scan';
// import * as contact from './contact';
// import * as agendaItem from './hs_agendaitem';
// import * as powerApps from './hs_powerapps';
import * as incident from './incident';

// import * as attendance from './hs_attendance';
// import * as conditionsAddressed from './hs_conditionsaddressed';
// import * as outcome from './hs_outcome';

// //     ,
// //     // ...contact,
// //     // ...attendance,
// //     // ...conditionsAddressed,
//  ...incident,
//  ...caseScan
// //     // ...outcome,

// //     // ...agencyResponse,
// //     // ...agendaItem,
// //     // ...powerApps
// };

// export * from './incident/incident_bpf';

// export * from "./case_scan";

export default {
    ...incident,
    ...caseScan
};