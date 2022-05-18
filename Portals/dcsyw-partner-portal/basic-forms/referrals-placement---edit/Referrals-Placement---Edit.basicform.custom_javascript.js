if (document.readyState === 'loading') {
    //debugger;
    //alert('loading...');  
    $("#EntityFormControl_0aea400c87e0ea11a813000d3a6a0b70").css("display", "none");


}

$(document).ready(function () {

    debugger;
    $("#EntityFormControl_0aea400c87e0ea11a813000d3a6a0b70").css("display", "block");
    notificationonload();
    //$("#hs_isactiveadultsupervisionrequiredwheninor").change(hideShowActionResponse);
    $("#hs_alerttype").change(hideshowAlerts);
    $("#hs_referraldetpossiblesafetyrisk_1").change(saftyRiskAlerts);
    $("#hs_referraldetpossiblesafetyrisk_0").change(saftyRiskAlerts);
    $("#hs_allergiesorintolerances").change(allergyAlerts);
    $("#hs_doesthechildhaveadisability").change(childDisablity);
    $("#hs_secondarydisabilitydiagnosis").change(secondchildDisablity);
    $("#hs_doesthechildhaveandisplan").change(planyes);
    $("#hs_childstrengthsneedsassessment").change(ndlsYes);
    $("#hs_doesthechildhaveadisability").change(reviewReport);
    $("#hs_doesthechildhaveandisplan").change(reviewReport);
    $("#hs_eligiblefortrs").change(trsreferral);
    $("#hs_caseplan").change(casePlan);
    $("#hs_primarylanguage").change(onLanguageChange);
    $("#hs_secondarylanguage").change(onLanguageChange);


    $('#hs_alerttype_label').css('color', 'red');
    $('#hs_additionalalerts_label').css('color', 'red');

    // hideShowActionResponse();
    collapsetabs();
    onLanguageChange();
    hideIsOfferField();

    ExportToCarerBtn();

    hidecolumnQ();

    hideshowAlerts();

    saftyRiskAlerts();
    allergyAlerts();
    childDisablity();
    secondchildDisablity();

    planyes();
    ndlsYes();
    casePlan();
    reviewReport();
    trsreferral();


    //$('.form-custom-actions .workflow-link[data-workflowid="392e8d0c-f3ff-4ba0-9d39-bc7a91c5be88"]').remove();

    // Shafi Code
    //1st function - 

    var anticipateddateofdischargeLbl = $("#hs_anticipateddateofdischarge_label");
    if (anticipateddateofdischargeLbl)
        anticipateddateofdischargeLbl.attr("title", "For pre-adoption referrals");

});

function onLanguageChange() {
    debugger;
    var primaryLanguage = $("#hs_primarylanguage").val();
    var secondrylanguage = $("#hs_secondarylanguage").val();
    if (primaryLanguage == "f8d384cd-f474-eb11-b1ab-000d3ad088df")// Other
    {
        $('#hs_childsotherprimarylanguage').show();
        $('#hs_childsotherprimarylanguage_label').show();
    }
    else {
        $('#hs_childsotherprimarylanguage').hide();
        $('#hs_childsotherprimarylanguage_label').hide();
    }
    if (secondrylanguage == "f8d384cd-f474-eb11-b1ab-000d3ad088df") {
        $('#hs_othersecondarylanguage').show();
        $('#hs_othersecondarylanguage_label').show();
    }
    else {
        $('#hs_othersecondarylanguage').hide();
        $('#hs_othersecondarylanguage_label').hide();
    }
}
function hideShowActionResponse() {
    var yes = $("#hs_isactiveadultsupervisionrequiredwheninor_1").is(":checked");
    if (yes == true) {
        // $('#hs_actionsthatcanbetakentomanagetherisksto').parent().show();
        //$('#hs_actionsthatcanbetakentomanagetherisksto').closest("tr").show();
        $('#hs_actionsthatcanbetakentomanagetherisksto').closest("td").show();
    }
    var no = $("#hs_isactiveadultsupervisionrequiredwheninor_0").is(":checked");
    if (no == true) {
        //$('#hs_actionsthatcanbetakentomanagetherisksto').parent().hide();
        //$('#hs_actionsthatcanbetakentomanagetherisksto').closest("tr").hide();
        $('#hs_actionsthatcanbetakentomanagetherisksto').closest("td").hide();
    }
}
function hideIsOfferField() {
    $("#hs_isofferapproved").closest("td").hide();
}

function ExportToCarerBtn() {
    var offerapproved = $('Input[Name*=hs_isofferapproved]:Checked').val();

    if (offerapproved == "1") {
        $('.form-custom-actions .workflow-link[data-workflowid="392e8d0c-f3ff-4ba0-9d39-bc7a91c5be88"]').remove();
    }
    else {
        $('.form-custom-actions .workflow-link[data-workflowid="8378636f-9954-4695-a427-23e78e57bc5c"]').remove();
    }
}

function hidecolumnQ() {


    $("#hs_title").closest("td").hide();
    $("#hs_firstname").closest("td").hide();
    $("#hs_lastname").closest("td").hide();
    $("#hs_dateofbirthage").closest("td").hide();
    $("#hs_newtocarealreadyincare").closest("td").hide();
    $("#hs_alerttype").closest("td").hide();
    $("#hs_additionalalerts").closest("td").hide();

    var Summary = $('div[data-name="Summary"]').closest('.tab');
    var Summarylabel = Summary.prev('.tab-title');
    Summary.hide();
    Summarylabel.hide();

    $("#UpdateButton").hide();

    var Referral = $('div[data-name="Referral Details"]').closest('.tab');
    var Referrallabel = Referral.prev('.tab-title');
    //Referral.show();
    Referrallabel.hide();

    debugger;
    var Demographic = $('div[data-name="My Demographic Details"]').closest('.tab');
    var Demographiclabel = Demographic.prev('.tab-title');
    //Referral.show();
    Demographiclabel.hide();

    debugger;
    // var serviceproviderReferredto = $('div[data-name="Service Outlets Referred To"]').closest('.tab');
    // var serviceproviderReferredtolabel = serviceproviderReferredto.prev('.tab-title');
    // //Referral.show();
    // serviceproviderReferredtolabel.hide();

    var Arrangement = $('div[data-name="My Care Arrangement Preferences"]').closest('.tab');
    var Arrangementlabel = Arrangement.prev('.tab-title');
    //Referral.show();
    Arrangementlabel.hide();

    var MyCulturalDetails = $('div[data-name="My Cultural Details"]').closest('.tab');
    var MyCulturalDetailslabel = MyCulturalDetails.prev('.tab-title');
    //Referral.show();
    MyCulturalDetailslabel.hide();

    var tab = $('div[data-name="CYP Profile"]').closest('.tab');
    var label = tab.prev('.tab-title');
    //tab.show();
    label.hide();

    //var Response = $('div[data-name="Referral Response"]').closest('.tab');
    //var Responselabel = Response.prev('.tab-title');
    //Response.show();
    //Responselabel.hide();

    var education = $('div[data-name="My Education / Day Care Details"]').closest('.tab');
    var educationlabel = education.prev('.tab-title');
    //Response.show();
    educationlabel.hide();

    var Appointments = $('div[data-name="My Appointments and Regular Activities"]').closest('.tab');
    var Appointmentslabel = Appointments.prev('.tab-title');
    //Response.show();
    Appointmentslabel.hide();


    var ReportedBehaviour = $('div[data-name="Current Trauma Behaviours : Reported Behaviour"]').closest('.tab');
    var ReportedBehaviourlabel = ReportedBehaviour.prev('.tab-title');
    //ReportedBehaviour.show();
    ReportedBehaviourlabel.hide();

    var Attachments = $('div[data-name="Attachments"]').closest('.tab');
    var Attachmentslabel = Attachments.prev('.tab-title');
    //Attachments.show();
    Attachmentslabel.hide();

    var BPF = $('div[data-name="CFR outstanding question about status vs BPF bar"]').closest('.tab');
    var BPFlabel = BPF.prev('.tab-title');
    //BPF.show();
    BPFlabel.hide();


    var TRS = $('div[data-name="TRS Stakeholder Consultation"]').closest('.tab');
    var TRSlabel = TRS.prev('.tab-title');
    //TRS.show();
    TRSlabel.hide();

    var Routine = $('div[data-name="My Routine Information"]').closest('.tab');
    var Routinelabel = Routine.prev('.tab-title');
    // Routine.show();
    Routinelabel.hide();

    var Youth = $('div[data-name="My Youth or Restorative Justice Information"]').closest('.tab');
    var Youthlabel = Youth.prev('.tab-title');
    //Youth.show();
    Youthlabel.hide();

    var Appointments = $('div[data-name="My Appointments and Regular Activities"]').closest('.tab');
    var Appointmentslabel = Appointments.prev('.tab-title');
    //Appointments.show();
    Appointmentslabel.hide();

    $('fieldset[aria-label="My Appointments and Regular Activities"]').closest('fieldset').show();

    var Employment = $('div[data-name="My Employment Details"]').closest('.tab');
    var Employmentlabel = Employment.prev('.tab-title');
    //Employment.show();
    Employmentlabel.hide();

    var Trauma = $('div[data-name="My Current Trauma Based Behaviours"]').closest('.tab');
    var Traumalabel = Trauma.prev('.tab-title');
    //Trauma.show();
    Traumalabel.hide();

    var Relationships = $('div[data-name="My Relationships"]').closest('.tab');
    var Relationshipslabel = Relationships.prev('.tab-title');
    //Relationships.show();
    Relationshipslabel.hide();

    var Family = $('div[data-name="My Family Contact Arrangements"]').closest('.tab');
    var Familylabel = Family.prev('.tab-title');
    //Family.show();
    Familylabel.hide();

    var PSU = $('div[data-name="PSU Details"]').closest('.tab');
    var PSUlabel = PSU.prev('.tab-title');
    //PSU.show();
    PSUlabel.hide();

    var Adoption = $('div[data-name="Adoption Details"]').closest('.tab');
    var Adoptionlabel = Adoption.prev('.tab-title');
    //Adoption.hide();
    Adoptionlabel.hide();

    var Disability = $('div[data-name="My Disability Details"]').closest('.tab');
    var Disabilitylabel = Disability.prev('.tab-title');
    //Life.hide();
    Disabilitylabel.hide();

    var Life = $('div[data-name="My Life Skills, Likes and Dislikes"]').closest('.tab');
    var Lifelabel = Life.prev('.tab-title');
    //Life.show();
    Lifelabel.hide();

    var Health = $('div[data-name="My Health Information"]').closest('.tab');
    var Healthlabel = Health.prev('.tab-title');
    //Health.show();
    Healthlabel.hide();

    var Support = $('div[data-name="My Support Needs"]').closest('.tab');
    var Supportlabel = Support.prev('.tab-title');
    //Support.show();
    Supportlabel.hide();

    var Protection = $('div[data-name="Child Protection and Care Arrangement History"]').closest('.tab');
    var Protectionlabel = Protection.prev('.tab-title');
    //Protection.show();
    Protectionlabel.hide();



    var tabs = $('div[data-name="Out of Region Referral Checklist"]').closest('.tab');
    var labels = tabs.prev('.tab-title');
    //tabs.show();
    labels.hide();


    var tab_29 = $('div[data-name="tab_29"]').closest('.tab');
    var tab_29label = tab_29.prev('.tab-title');
    //tab_29.hide();
    tab_29label.hide();


    $("#hs_caseplangoal").closest("td").hide();
    $("#hs_suggestedcarers").closest("td").hide();
    $("#hs_namedsiblingsinsiblinggroup").closest("td").hide();

    $("#hs_preferredname").closest("td").hide();
    $("#hs_legalname").closest("td").hide();
    $("#hs_dateofbirth").closest("td").hide();
    $("#hs_preferred").closest("td").hide();
    $("#hs_genderidentity").closest("td").hide();
    $("#hs_culturalname").closest("td").hide();
    $("#hs_meaningofculture").closest("td").hide();
    $("#hs_culturalcommunitytotem").closest("td").hide();
    $("#hs_islandercommunity").closest("td").hide();
    $("#hs_culturalcommunitylocationorarea").closest("td").hide();
    $("#hs_culturalcommunityisland").closest("td").hide();
    $("#hs_culturalcommunitylanguagegroup").closest("td").hide();
    $("#hs_culturalcommunityavoidancerelationships").closest("td").hide();
   // $("#hs_regionofbirth").closest("td").hide();
   $("#hs_regionofbirthplace").closest("td").hide();
    $("#hs_childsprimarylanguage").closest("td").hide();
    $("#hs_childssecondarylanguage").closest("td").hide();
    $("#hs_interpreterrequired").closest("td").hide();
    $("#hs_specialdaysorculturalevents").closest("td").hide();
    $("#hs_religionimportance").closest("td").hide();
    $("#hs_religion").closest("td").hide();
    $("#hs_culturaldietaryrequirements").closest("td").hide();
    $("#hs_schoolkindydaycarestarttime").closest("td").hide();
    $("#hs_schoolkindydaycareclosetime").closest("td").hide();
    $("#hs_transportarrangements").closest("td").hide();
    $("#hs_attendingbeforeschoolcare").closest("td").hide();
    $("#hs_beforeschoolcarestarttime").closest("td").hide();
    $("#hs_beforeschoolcareendtime").closest("td").hide();

    //$("#ServiceOutletsReferredToInTab").closest("td").hide();

    $("#hs_attendingafterschoolcare").closest("td").hide();
    $("#hs_afterschoolcarestarttime").closest("td").hide();
    $("#hs_afterschoolcareendtime").closest("td").hide();
    $("#hs_currentlysuspended").closest("td").hide();
    $("#hs_currentschoolattendancedetails").closest("td").hide();
    $("#hs_doesthechildhaveandisplan").closest("td").hide();



    $("#hs_telephone").closest("td").hide();
    $("#hs_evolverationale").closest("td").hide();
    $("#hs_healthcarecardexpiry").closest("td").hide();
    $("#hs_medicarecardexpiry").closest("td").hide();
    $("#hs_groupprogramdescription").closest("td").hide();
    $("#hs_childyoungpersonsownview").closest("td").hide();
    $("#hs_firstname").closest("td").hide();
    $("#hs_sourceofview").closest("td").hide();
    $("#hs_additionalalerts").closest("td").hide();
    $("#hs_lastname").closest("td").hide();
    $("#hs_dateofbirthage").closest("td").hide();
    //notificationonload();
    $("#hs_culturalidentity").closest("td").hide();
    $("#hs_ethnicity").closest("td").hide();
    $("#hs_religion").closest("td").hide();
    $("#hs_sex").closest("td").hide();
    $("#hs_carearrangementtype").closest("td").hide();
    $("#hs_supportlevel").closest("td").hide();
    $("#hs_startdate").closest("td").hide();
    $("#hs_newtocarealreadyincare").closest("td").hide();
    $("#hs_alerttype").closest("td").hide();

    $("#hs_alledgedabusetype").closest("td").hide();
    $("#hs_referralreason").closest("td").hide();
    $("#hs_referralrationale").closest("td").hide();
    $("#hs_sensitive").closest("td").hide();
    $("#hs_partofasiblinggroup").closest("td").hide();
    $("#hs_requestingserviceprovider").closest("td").hide();
    $("#hs_placementrequestdateandtime").closest("td").hide();
    $("#hs_servicecentre").closest("td").hide();
    $("#hs_enddate").closest("td").hide();
    $("#hs_anticipateddateofdischarge").closest("td").hide();
    $("#hs_category").closest("td").hide();
    $("#hs_explanation").closest("td").hide();
    $("#hs_preferredname").closest("td").hide();
    $("#hs_legalname").closest("td").hide();
    $("#hs_icmspersonid").closest("td").hide();
    $("#hs_carerhospitalvisitapproval").closest("td").hide();
    $("#hs_adoptioncareagreementsigndate").closest("td").hide();
    $("#hs_date").closest("td").hide();
    $("#hs_discussionrecord").closest("td").hide();
    $("#hs_narrative").closest("td").hide();
    $("#hs_dateandagelastupdated").closest("td").hide();
    $("#hs_dateandage").closest("td").hide();
    $("#hs_manager").closest("td").hide();
    $("#hs_address").closest("td").hide();
    $("#hs_mobile").closest("td").hide();

   // $("#ServiceOutletsReferredToInTab").closest("td").hide();

    $("#hs_childssecondarylanguage").closest("td").hide();
   // $("#hs_regionofbirth").closest("td").hide();
   $("#hs_regionofbirthplace").closest("td").hide();
    $("#hs_childsprimarylanguage").closest("td").hide();
    $("#hs_interpreterrequired").closest("td").hide();
    $("#hs_discussedwith").closest("td").hide();
    $("#hs_supportsrequiredforbehaviour").closest("td").hide();
    $("#hs_currentbehaviourconfirmed").closest("td").hide();
    $("#hs_source").closest("td").hide();
    $("#hs_environmentdescription").closest("td").hide();
    $("#hs_doesbehaviourneedsupervision").closest("td").hide();
    $("#hs_supervisiondescription").closest("td").hide();
    $("#hs_supportneedsallowance").closest("td").hide();
    $("#hs_csnalevel").closest("td").hide();
    $("#hs_positivebehavioursupportplan").closest("td").hide();
    $("#hs_agetheabuseoccurredat").closest("td").hide();
    $("#hs_currentissuesconcerns").closest("td").hide();
    $("#hs_datecsnalastupdated").closest("td").hide();
    $("#hs_attendingschoolkindyordaycare").closest("td").hide();
    $("#hs_schoolkindydaycarename").closest("td").hide();
    $("#hs_grade").closest("td").hide();
    $("#hs_locationaddress").closest("td").hide();
    $("#hs_schoolkindydaycarestarttime").closest("td").hide();
    $("#hs_schoolkindydaycareclosetime").closest("td").hide();
    $("#hs_beforeschoolcarestarttime").closest("td").hide();
    $("#hs_beforeschoolcareendtime").closest("td").hide();
    $("#hs_afterschoolcarestarttime").closest("td").hide();
    $("#hs_afterschoolcareendtime").closest("td").hide();
    $("#hs_employername").closest("td").hide();
    $("#hs_employerlocationaddress").closest("td").hide();
    $("#hs_employmenttransportarrangements").closest("td").hide();
    $("#hs_yjcaseworkername").closest("td").hide();
    $("#hs_nextappointmentdate").closest("td").hide();
    $("#hs_nextappointmenttime").closest("td").hide();
    $("#hs_appointmentlocationoraddress").closest("td").hide();
    $("#hs_familycontactsupervision").closest("td").hide();
    $("#hs_carerinvolvementinsupervision").closest("td").hide();
    $("#hs_mysettlingroutine").closest("td").hide();
    $("#hs_mymorningroutine").closest("td").hide();
    $("#hs_myafternooneveningroutine").closest("td").hide();
    $("#hs_mybedtimeroutine").closest("td").hide();
    $("#hs_myweekendroutine").closest("td").hide();
    $("#hs_eligiblefortrs").closest("td").hide();
    $("#hs_evolvesupport").closest("td").hide();
    $("#hs_independentpersonrationale").closest("td").hide();
    $("#hs_independentpersonsupport").closest("td").hide();
    $("#hs_currentcarercareservicerationale").closest("td").hide();
    $("#hs_currentcarercareservicesupport").closest("td").hide();
    $("#hs_comments").closest("td").hide();
    $("#hs_allergiesorintolerances").closest("td").hide();
    $("#hs_allergyorintoleranceitemhs_allergyorintolerancereaction").closest("td").hide();
    $("#hs_requiresregularmedication").closest("td").hide();
    $("#hs_medicationname").closest("td").hide();
    $("#hs_medicationdosage").closest("td").hide();
    $("#hs_medicalormentalhealthcondition").closest("td").hide();
    $("#hs_isthisatransmittablecondition").closest("td").hide();
    $("#hs_conditionimpacttodailyliving").closest("td").hide();
    $("#hs_infantfeedingproblems").closest("td").hide();
    $("#hs_feedingproblemsdescription").closest("td").hide();
    $("#hs_regulargpordentistorthodontist").closest("td").hide();
    $("#hs_healthpractitionername").closest("td").hide();
    $("#hs_healthpractitionertype").closest("td").hide();
    $("#hs_healthpractitioneraddress").closest("td").hide();
    $("#hs_healthpractitionertelephone").closest("td").hide();
    $("#hs_evolveinvolvement").closest("td").hide();
    $("#hs_evolvepractitionername").closest("td").hide();
    $("#hs_evolvepractitioneraddress").closest("td").hide();
    $("#hs_evolvepractitionertelephone").closest("td").hide();
    $("#hs_medicarecardnumber").closest("td").hide();
    $("#hs_healthcarecardnumber").closest("td").hide();
    $("#hs_immunisationdate").closest("td").hide();
    $("#hs_doesthechildhaveadisability").closest("td").hide();
    $("#hs_ndisnumber").closest("td").hide();
    $("#hs_ndisplanstartdate").closest("td").hide();
    $("#hs_ndisplanreviewdate").closest("td").hide();
    $("#hs_ndispbsp").closest("td").hide();
    $("#hs_meetingdevelopmentalmilestones").closest("td").hide();
    $("#hs_developmentalmilestonedescription").closest("td").hide();
    $("#hs_clearcommunicationskills").closest("td").hide();
    $("#hs_communicationdescription").closest("td").hide();
    $("#hs_groupprogramparticipation").closest("td").hide();
    $("#hs_assitancewithselfcarehygiene").closest("td").hide();
    $("#hs_assistancedescription").closest("td").hide();
    $("#hs_favouritefood").closest("td").hide();
    $("#hs_fooddislikes").closest("td").hide();
    $("#hs_foodlikes").closest("td").hide();
    $("#hs_possiblesafetyrisk").closest("td").hide();
    $("#hs_description").closest("td").hide();
    $("#hs_istheproposedoutofregionplacementrequired").closest("td").hide();
    $("#hs_safetyriskoutofregionplacementrationale").closest("td").hide();
    $("#hs_doestheproposedoutofregionplacementmeanth").closest("td").hide();
    $("#hs_familycommunityconnectionsoutofregionplac").closest("td").hide();
    $("#hs_doestheproposedoutofregionplacementfacili").closest("td").hide();
    $("#hs_medicalrequirementsoutofregionplacementra").closest("td").hide();
    $("#hs_educationrequirementsoutofregionplacement").closest("td").hide();
    $("#hs_carerhospitalvisitapproval").closest("td").hide();
    $("#hs_carerhospitalvisitapproval").closest("td").hide();
    $("#hs_carerhospitalvisitapproval").closest("td").hide();
    $("#hs_carerhospitalvisitapproval").closest("td").hide();
    $("#hs_carerhospitalvisitapproval").closest("td").hide();
    $("#hs_secondarydisabilitydiagnosis").closest("td").hide();

    setInterval(function () {

        //debugger;
        var table = $("#careagreements table.table.table-striped.table-fluid tbody tr").length;
        var type;
        var startDate;
        var endDate;
        $("#careagreements").find(".view-grid").find('td').each(function (index) {
            //debugger;
            if ($(this)[0].getAttribute("data-attribute") == "hs_filteredtype") {
                type = ($(this)[0].textContent);

            }
            if ($(this)[0].getAttribute("data-attribute") == "hs_startdate") {
                startDate = ($(this)[0].textContent);

            }
            if ($(this)[0].getAttribute("data-attribute") == "hs_enddate") {
                endDate = ($(this)[0].textContent);

            }
        });
        if ((table != 0) && (type != 14 || type != 13) && (startDate != null) && (endDate != null)) {
            debugger;
            // alert("Identified");

            if ($("#hs_preadpotreferral") != null) {
                var hs_preadpotreferral = $("input:radio[name='ctl00$ContentContainer$EntityFormControl_0aea400c87e0ea11a813000d3a6a0b70$EntityFormControl_0aea400c87e0ea11a813000d3a6a0b70_EntityFormView$hs_preadpotreferral']:checked").val();
                if (hs_preadpotreferral == true) {
                    var Adoption = $('div[data-name="Adoption Details"]').closest('.tab');
                    var Adoptionlabel = Adoption.prev('.tab-title');
                    //Adoption.hide();
                    Adoptionlabel.show();
                }
                else {
                    var Adoption = $('div[data-name="Adoption Details"]').closest('.tab');
                    var Adoptionlabel = Adoption.prev('.tab-title');
                    //Adoption.hide();
                    Adoptionlabel.hide();
                }
            }

            if ($("#hs_eligiblefortrs") != null) {
                var hs_eligiblefortrs = $("input:radio[name='ctl00$ContentContainer$EntityFormControl_0aea400c87e0ea11a813000d3a6a0b70$EntityFormControl_0aea400c87e0ea11a813000d3a6a0b70_EntityFormView$hs_eligiblefortrs']:checked").val();
                if (hs_eligiblefortrs == true) {
                    var TRS = $('div[data-name="TRS Stakeholder Consultation"]').closest('.tab');
                    var TRSlabel = TRS.prev('.tab-title');
                    //TRS.show();
                    TRSlabel.show();
                }
                else {
                    var TRS = $('div[data-name="TRS Stakeholder Consultation"]').closest('.tab');
                    var TRSlabel = TRS.prev('.tab-title');
                    //TRS.show();
                    TRSlabel.hide();
                }
            }

            //hs_eligiblefortrs         

            var Summary = $('div[data-name="Summary"]').closest('.tab');
            var Summarylabel = Summary.prev('.tab-title');
            Summary.show();
            Summarylabel.show();

            $("#UpdateButton").hide();

            var Referral = $('div[data-name="Referral Details"]').closest('.tab');
            var Referrallabel = Referral.prev('.tab-title');
            //Referral.show();
            Referrallabel.show();

            debugger;
            var Demographic = $('div[data-name="My Demographic Details"]').closest('.tab');
            var Demographiclabel = Demographic.prev('.tab-title');
            //Referral.show();
            Demographiclabel.show();

            debugger;
            var serviceproviderReferredto = $('div[data-name="Service Outlets Referred To"]').closest('.tab');
            var serviceproviderReferredtolabel = serviceproviderReferredto.prev('.tab-title');
            //Referral.show();
            serviceproviderReferredtolabel.show();

            var Arrangement = $('div[data-name="My Care Arrangement Preferences"]').closest('.tab');
            var Arrangementlabel = Arrangement.prev('.tab-title');
            //Referral.show();
            Arrangementlabel.show();

            var MyCulturalDetails = $('div[data-name="My Cultural Details"]').closest('.tab');
            var MyCulturalDetailslabel = MyCulturalDetails.prev('.tab-title');
            //Referral.show();
            MyCulturalDetailslabel.show();

            var tab = $('div[data-name="CYP Profile"]').closest('.tab');
            var label = tab.prev('.tab-title');
            //tab.show();
            label.show();

            var Response = $('div[data-name="Referral Response"]').closest('.tab');
            var Responselabel = Response.prev('.tab-title');
            //Response.show();
            Responselabel.show();

            var education = $('div[data-name="My Education / Day Care Details"]').closest('.tab');
            var educationlabel = education.prev('.tab-title');
            //Response.show();
            educationlabel.show();

            var Appointments = $('div[data-name="My Appointments and Regular Activities"]').closest('.tab');
            var Appointmentslabel = Appointments.prev('.tab-title');
            //Response.show();
            Appointmentslabel.show();


            var ReportedBehaviour = $('div[data-name="Current Trauma Behaviours : Reported Behaviour"]').closest('.tab');
            var ReportedBehaviourlabel = ReportedBehaviour.prev('.tab-title');
            //ReportedBehaviour.show();
            ReportedBehaviourlabel.show();

            var Attachments = $('div[data-name="Attachments"]').closest('.tab');
            var Attachmentslabel = Attachments.prev('.tab-title');
            //Attachments.show();
            Attachmentslabel.show();

            var BPF = $('div[data-name="CFR outstanding question about status vs BPF bar"]').closest('.tab');
            var BPFlabel = BPF.prev('.tab-title');
            //BPF.show();
            BPFlabel.show();

            var Routine = $('div[data-name="My Routine Information"]').closest('.tab');
            var Routinelabel = Routine.prev('.tab-title');
            // Routine.show();
            Routinelabel.show();

            var Youth = $('div[data-name="My Youth or Restorative Justice Information"]').closest('.tab');
            var Youthlabel = Youth.prev('.tab-title');
            //Youth.show();
            Youthlabel.show();

            var Appointments = $('div[data-name="My Appointments and Regular Activities"]').closest('.tab');
            var Appointmentslabel = Appointments.prev('.tab-title');
            //Appointments.show();
            Appointmentslabel.show();

            $('fieldset[aria-label="My Appointments and Regular Activities"]').closest('fieldset').show();

            var Employment = $('div[data-name="My Employment Details"]').closest('.tab');
            var Employmentlabel = Employment.prev('.tab-title');
            //Employment.show();
            Employmentlabel.show();

            var Trauma = $('div[data-name="My Current Trauma Based Behaviours"]').closest('.tab');
            var Traumalabel = Trauma.prev('.tab-title');
            //Trauma.show();
            Traumalabel.show();

            var Relationships = $('div[data-name="My Relationships"]').closest('.tab');
            var Relationshipslabel = Relationships.prev('.tab-title');
            //Relationships.show();
            Relationshipslabel.show();

            var Family = $('div[data-name="My Family Contact Arrangements"]').closest('.tab');
            var Familylabel = Family.prev('.tab-title');
            //Family.show();
            Familylabel.show();

            var PSU = $('div[data-name="PSU Details"]').closest('.tab');
            var PSUlabel = PSU.prev('.tab-title');
            //PSU.show();
            PSUlabel.show();

            var Disability = $('div[data-name="My Disability Details"]').closest('.tab');
            var Disabilitylabel = Disability.prev('.tab-title');
            //Life.hide();
            Disabilitylabel.show();

            var Life = $('div[data-name="My Life Skills, Likes and Dislikes"]').closest('.tab');
            var Lifelabel = Life.prev('.tab-title');
            //Life.show();
            Lifelabel.show();

            var Health = $('div[data-name="My Health Information"]').closest('.tab');
            var Healthlabel = Health.prev('.tab-title');
            //Health.show();
            Healthlabel.show();

            var Support = $('div[data-name="My Support Needs"]').closest('.tab');
            var Supportlabel = Support.prev('.tab-title');
            //Support.show();
            Supportlabel.show();

            var Protection = $('div[data-name="Child Protection and Care Arrangement History"]').closest('.tab');
            var Protectionlabel = Protection.prev('.tab-title');
            //Protection.show();
            Protectionlabel.show();

            var tabs = $('div[data-name="Out of Region Referral Checklist"]').closest('.tab');
            var labels = tabs.prev('.tab-title');
            //tabs.show();
            labels.show();

            var tab_29 = $('div[data-name="tab_29"]').closest('.tab');
            var tab_29label = tab_29.prev('.tab-title');
            //tab_29.hide();
            tab_29label.show();

            $("#hs_preadpotreferral").closest("td").hide();
            $("#hs_title").closest("td").show();
            $("#hs_firstname").closest("td").show();
            $("#hs_lastname").closest("td").show();
            $("#hs_dateofbirthage").closest("td").show();
            $("#hs_newtocarealreadyincare").closest("td").show();
            $("#hs_alerttype").closest("td").show();
            $("#hs_additionalalerts").closest("td").show();
$("#Namedsiblingsinsiblinggroup").closest("td").show();
            $("#hs_currentlocationaddress").closest("td").show();
            $("#hs_primarylanguage").closest("td").show();
            $("#hs_secondarylanguage").closest("td").show();
            $("#hs_religionimportancedd").closest("td").show();
            $("#hs_culturalpreferredname").closest("td").show();
            $("#hs_culturalcommunitylocationorareaaddress").closest("td").show();

            $("#hs_caseplangoal").closest("td").show();
            $("#hs_suggestedcarers").closest("td").show();
            $("#hs_namedsiblingsinsiblinggroup").closest("td").show();

            $("#Alerts").show();
            $("#Attachments").show();
            $("#hs_doesthechildhaveandisplan").closest("td").show();
            $("#hs_preferredname").closest("td").show();
            $("#hs_legalname").closest("td").show();
            $("#hs_dateofbirth").closest("td").show();
            $("#hs_preferred").closest("td").show();
            $("#hs_genderidentity").closest("td").show();
            $("#hs_culturalname").closest("td").show();
            $("#hs_meaningofculture").closest("td").show();
            $("#hs_culturalcommunitytotem").closest("td").show();
            $("#hs_islandercommunity").closest("td").show();
            $("#hs_culturalcommunitylocationorarea").closest("td").show();
            $("#hs_culturalcommunityisland").closest("td").show();
            $("#hs_culturalcommunitylanguagegroup").closest("td").show();
            $("#hs_culturalcommunityavoidancerelationships").closest("td").show();
           // $("#hs_regionofbirth").closest("td").show();
			$("#hs_regionofbirthplace").closest("td").show();
            $("#hs_childsprimarylanguage").closest("td").show();
            $("#hs_childssecondarylanguage").closest("td").show();
            $("#hs_interpreterrequired").closest("td").show();
            $("#hs_specialdaysorculturalevents").closest("td").show();
            $("#hs_religionimportance").closest("td").show();
            $("#hs_religion").closest("td").show();
            $("#hs_culturaldietaryrequirements").closest("td").show();
            $("#hs_schoolkindydaycarestarttime").closest("td").show();
            $("#hs_schoolkindydaycareclosetime").closest("td").show();
            $("#hs_transportarrangements").closest("td").show();
            $("#hs_attendingbeforeschoolcare").closest("td").show();
            $("#hs_beforeschoolcarestarttime").closest("td").show();
            $("#hs_beforeschoolcareendtime").closest("td").show();
            $("#hs_attendingafterschoolcare").closest("td").show();
            $("#hs_afterschoolcarestarttime").closest("td").show();
            $("#hs_afterschoolcareendtime").closest("td").show();
            $("#hs_currentlysuspended").closest("td").show();
            $("#hs_currentschoolattendancedetails").closest("td").show();

            $("#ServiceOutletsReferredToInTab").closest("td").show();

            // $("#UpdateButton").show();

            $("#hs_secondarydisabilitydiagnosis").closest("td").show();
            $("#hs_telephone").closest("td").show();
            $("#hs_healthcarecardexpiry").closest("td").show();
            $("#hs_medicarecardexpiry").closest("td").show();
            $("#hs_evolverationale").closest("td").show();
            $("#hs_groupprogramdescription").closest("td").show();
            $("#hs_sourceofview").closest("td").show();
            $("#hs_childyoungpersonsownview").closest("td").show();
            $("#hs_firstname").closest("td").show();
            $("#hs_lastname").closest("td").show();
            $("#hs_dateofbirthage").closest("td").show();
            $("#hs_culturalidentity").closest("td").show();
            $("#hs_ethnicity").closest("td").show();
            $("#hs_religion").closest("td").show();
            $("#hs_sex").closest("td").show();
            $("#hs_carearrangementtype").closest("td").show();
            $("#hs_supportlevel").closest("td").show();
            $("#hs_startdate").closest("td").show();
            $("#hs_newtocarealreadyincare").closest("td").show();
            $("#hs_alerttype").closest("td").show();
            $("#hs_title").closest("td").show();
            $("#hs_alledgedabusetype").closest("td").show();
            $("#hs_referralreason").closest("td").show();
            $("#hs_referralrationale").closest("td").show();
            $("#hs_sensitive").closest("td").show();
            $("#hs_partofasiblinggroup").closest("td").show();
            $("#hs_requestingserviceprovider").closest("td").show();
            $("#hs_placementrequestdateandtime").closest("td").show();
            $("#hs_servicecentre").closest("td").show();
            $("#hs_enddate").closest("td").show();
            $("#hs_anticipateddateofdischarge").closest("td").show();
            $("#hs_category").closest("td").show();
            $("#hs_explanation").closest("td").show();
            $("#hs_preferredname").closest("td").show();
            $("#hs_legalname").closest("td").show();
            $("#hs_icmspersonid").closest("td").show();
            $("#hs_carerhospitalvisitapproval").closest("td").show();
            $("#hs_adoptioncareagreementsigndate").closest("td").show();
            $("#hs_date").closest("td").show();
            $("#hs_discussionrecord").closest("td").show();
            $("#hs_narrative").closest("td").show();
            $("#hs_dateandagelastupdated").closest("td").show();
            $("#hs_dateandage").closest("td").show();
            $("#hs_manager").closest("td").show();
            $("#hs_address").closest("td").show();
            $("#hs_mobile").closest("td").show();
            $("#hs_childssecondarylanguage").closest("td").show();
           // $("#hs_regionofbirth").closest("td").show();
			$("#hs_regionofbirthplace").closest("td").show();
            $("#hs_childsprimarylanguage").closest("td").show();
            $("#hs_interpreterrequired").closest("td").show();
            $("#hs_discussedwith").closest("td").show();
            $("#hs_supportsrequiredforbehaviour").closest("td").show();
            $("#hs_currentbehaviourconfirmed").closest("td").show();
            $("#hs_source").closest("td").show();
            $("#hs_environmentdescription").closest("td").show();
            $("#hs_doesbehaviourneedsupervision").closest("td").show();
            $("#hs_supervisiondescription").closest("td").show();
            $("#hs_supportneedsallowance").closest("td").show();
            $("#hs_csnalevel").closest("td").show();
            $("#hs_positivebehavioursupportplan").closest("td").show();
            $("#hs_agetheabuseoccurredat").closest("td").show();
            $("#hs_currentissuesconcerns").closest("td").show();
            $("#hs_datecsnalastupdated").closest("td").show();
            $("#hs_attendingschoolkindyordaycare").closest("td").show();
            $("#hs_schoolkindydaycarename").closest("td").show();
            $("#hs_grade").closest("td").show();
            $("#hs_locationaddress").closest("td").show();
            $("#hs_schoolkindydaycarestarttime").closest("td").show();
            $("#hs_schoolkindydaycareclosetime").closest("td").show();
            $("#hs_beforeschoolcarestarttime").closest("td").show();
            $("#hs_beforeschoolcareendtime").closest("td").show();
            $("#hs_afterschoolcarestarttime").closest("td").show();
            $("#hs_afterschoolcareendtime").closest("td").show();
            $("#hs_employername").closest("td").show();
            $("#hs_employerlocationaddress").closest("td").show();
            $("#hs_employmenttransportarrangements").closest("td").show();
            $("#hs_yjcaseworkername").closest("td").show();
            $("#hs_nextappointmentdate").closest("td").show();
            $("#hs_nextappointmenttime").closest("td").show();
            $("#hs_appointmentlocationoraddress").closest("td").show();
            $("#hs_familycontactsupervision").closest("td").show();
            $("#hs_carerinvolvementinsupervision").closest("td").show();
            $("#hs_mysettlingroutine").closest("td").show();
            $("#hs_mymorningroutine").closest("td").show();
            $("#hs_myafternooneveningroutine").closest("td").show();
            $("#hs_mybedtimeroutine").closest("td").show();
            $("#hs_myweekendroutine").closest("td").show();
            $("#hs_eligiblefortrs").closest("td").show();
            $("#hs_evolvesupport").closest("td").show();
            $("#hs_independentpersonrationale").closest("td").show();
            $("#hs_independentpersonsupport").closest("td").show();
            $("#hs_currentcarercareservicerationale").closest("td").show();
            $("#hs_currentcarercareservicesupport").closest("td").show();
            $("#hs_comments").closest("td").show();
            $("#hs_allergiesorintolerances").closest("td").show();
            $("#hs_allergyorintoleranceitemhs_allergyorintolerancereaction").closest("td").show();
            $("#hs_requiresregularmedication").closest("td").show();
            $("#hs_medicationname").closest("td").show();
            $("#hs_medicationdosage").closest("td").show();
            $("#hs_medicalormentalhealthcondition").closest("td").show();
            $("#hs_isthisatransmittablecondition").closest("td").show();
            $("#hs_conditionimpacttodailyliving").closest("td").show();
            $("#hs_infantfeedingproblems").closest("td").show();
            $("#hs_feedingproblemsdescription").closest("td").show();
            $("#hs_regulargpordentistorthodontist").closest("td").show();
            $("#hs_healthpractitionername").closest("td").show();
            $("#hs_healthpractitionertype").closest("td").show();
            $("#hs_healthpractitioneraddress").closest("td").show();
            $("#hs_healthpractitionertelephone").closest("td").show();
            $("#hs_evolveinvolvement").closest("td").show();
            $("#hs_evolvepractitionername").closest("td").show();
            $("#hs_evolvepractitioneraddress").closest("td").show();
            $("#hs_evolvepractitionertelephone").closest("td").show();
            $("#hs_medicarecardnumber").closest("td").show();
            $("#hs_healthcarecardnumber").closest("td").show();
            $("#hs_immunisationdate").closest("td").show();
            $("#hs_doesthechildhaveadisability").closest("td").show();
            $("#hs_ndisnumber").closest("td").show();
            $("#hs_ndisplanstartdate").closest("td").show();
            $("#hs_ndisplanreviewdate").closest("td").show();
            $("#hs_ndispbsp").closest("td").show();
            $("#hs_meetingdevelopmentalmilestones").closest("td").show();
            $("#hs_developmentalmilestonedescription").closest("td").show();
            $("#hs_clearcommunicationskills").closest("td").show();
            $("#hs_communicationdescription").closest("td").show();
            $("#hs_groupprogramparticipation").closest("td").show();
            $("#hs_assitancewithselfcarehygiene").closest("td").show();
            $("#hs_assistancedescription").closest("td").show();
            $("#hs_favouritefood").closest("td").show();
            $("#hs_fooddislikes").closest("td").show();
            $("#hs_foodlikes").closest("td").show();
            $("#hs_possiblesafetyrisk").closest("td").show();
            $("#hs_description").closest("td").show();
            $("#hs_istheproposedoutofregionplacementrequired").closest("td").show();
            $("#hs_safetyriskoutofregionplacementrationale").closest("td").show();
            $("#hs_doestheproposedoutofregionplacementmeanth").closest("td").show();
            $("#hs_familycommunityconnectionsoutofregionplac").closest("td").show();
            $("#hs_doestheproposedoutofregionplacementfacili").closest("td").show();
            $("#hs_medicalrequirementsoutofregionplacementra").closest("td").show();
            $("#hs_educationrequirementsoutofregionplacement").closest("td").show();
            $("#hs_additionalalerts").closest("td").show();
            $("#hs_currentlocation").closest("td").show();
            $("#hs_photograph").closest("td").show();
            $("#hs_ndisplanenddate").closest("td").show();
            $("#hs_ndisplanstatus").closest("td").show();
            $("#hs_ndissupportcoordinator").closest("td").show();
            $('fieldset[aria-label="NDIS Details"]').closest('fieldset').show();
            $('fieldset[aria-label="Safety risk"]').closest('fieldset').show();

            $("#ServiceOutletsReferredToInTab").closest("td").show();

        }
        else {
            //  alert("De - Identified");
            $("#UpdateButton").hide();

            var Referral = $('div[data-name="Referral Details"]').closest('.tab');
            var Referrallabel = Referral.prev('.tab-title');
            //Referral.show();
            Referrallabel.show();

            debugger;
            var Demographic = $('div[data-name="My Demographic Details"]').closest('.tab');
            var Demographiclabel = Demographic.prev('.tab-title');
            //Referral.show();
            Demographiclabel.show();

            debugger;
            var serviceproviderReferredto = $('div[data-name="Service Outlets Referred To"]').closest('.tab');
            var serviceproviderReferredtolabel = serviceproviderReferredto.prev('.tab-title');
            //Referral.show();
            serviceproviderReferredtolabel.show();

            var Support = $('div[data-name="My Support Needs"]').closest('.tab');
            var Supportlabel = Support.prev('.tab-title');
            //Support.show();
            //Supportlabel.show();

            var Disability = $('div[data-name="My Disability Details"]').closest('.tab');
            var Disabilitylabel = Disability.prev('.tab-title');
            //Life.hide();
            Disabilitylabel.show();


            var education = $('div[data-name="My Education / Day Care Details"]').closest('.tab');
            var educationlabel = education.prev('.tab-title');
            //Response.show();
            educationlabel.show();

            var Arrangement = $('div[data-name="My Care Arrangement Preferences"]').closest('.tab');
            var Arrangementlabel = Arrangement.prev('.tab-title');
            //Referral.show();
            Arrangementlabel.show();


            var MyCulturalDetails = $('div[data-name="My Cultural Details"]').closest('.tab');
            var MyCulturalDetailslabel = MyCulturalDetails.prev('.tab-title');
            //Referral.show();
            MyCulturalDetailslabel.show();

            $("#hs_preadpotreferral").closest("td").hide();

            $("#hs_title").closest("td").hide();
            $("#hs_firstname").closest("td").hide();
            $("#hs_lastname").closest("td").hide();
            $("#hs_dateofbirthage").closest("td").hide();
            $("#hs_newtocarealreadyincare").closest("td").hide();
            $("#hs_alerttype").closest("td").hide();
            $("#hs_additionalalerts").closest("td").hide();
$("#Namedsiblingsinsiblinggroup").closest("td").hide();
            $("#hs_currentlocationaddress").closest("td").hide();
            $("#hs_primarylanguage").closest("td").hide();
            $("#hs_secondarylanguage").closest("td").hide();
            $("#hs_religionimportancedd").closest("td").hide();
            $("#hs_culturalpreferredname").closest("td").hide();
            $("#hs_culturalcommunitylocationorareaaddress").closest("td").hide();
            
            $('fieldset[aria-label="NDIS Details"]').closest('fieldset').hide();
            $('fieldset[aria-label="Safety risk"]').closest('fieldset').hide();
            $("#hs_ndisplanstatus").closest("td").hide();
            $("#hs_ndissupportcoordinator").closest("td").hide();

            $("#hs_currentlocation").closest("td").hide();
            $("#hs_caseplangoal").closest("td").hide();
            $("#hs_suggestedcarers").closest("td").hide();
            $("#hs_namedsiblingsinsiblinggroup").closest("td").hide();

            $("#hs_preferredname").closest("td").hide();
            $("#hs_legalname").closest("td").hide();
            $("#hs_dateofbirth").closest("td").hide();
            $("#hs_preferred").closest("td").hide();
            $("#hs_genderidentity").closest("td").hide();
            $("#hs_culturalname").closest("td").hide();
            $("#hs_meaningofculture").closest("td").hide();
            $("#hs_culturalcommunitytotem").closest("td").hide();
            $("#hs_islandercommunity").closest("td").hide();
            $("#hs_culturalcommunitylocationorarea").closest("td").hide();
            $("#hs_culturalcommunityisland").closest("td").hide();
            $("#hs_culturalcommunitylanguagegroup").closest("td").hide();
            $("#hs_culturalcommunityavoidancerelationships").closest("td").hide();
           // $("#hs_regionofbirth").closest("td").hide();
			$("#hs_regionofbirthplace").closest("td").hide();
            $("#hs_childsprimarylanguage").closest("td").hide();
            $("#hs_childssecondarylanguage").closest("td").hide();
            $("#hs_interpreterrequired").closest("td").hide();
            $("#hs_specialdaysorculturalevents").closest("td").hide();
            $("#hs_religionimportance").closest("td").hide();
            $("#hs_religion").closest("td").hide();
            $("#hs_culturaldietaryrequirements").closest("td").hide();
            $("#hs_schoolkindydaycarestarttime").closest("td").hide();
            $("#hs_schoolkindydaycareclosetime").closest("td").hide();
            $("#hs_transportarrangements").closest("td").hide();
            $("#hs_attendingbeforeschoolcare").closest("td").hide();
            $("#hs_beforeschoolcarestarttime").closest("td").hide();
            $("#hs_beforeschoolcareendtime").closest("td").hide();
            $("#hs_attendingafterschoolcare").closest("td").hide();
            $("#hs_afterschoolcarestarttime").closest("td").hide();
            $("#hs_afterschoolcareendtime").closest("td").hide();
            $("#hs_currentlysuspended").closest("td").hide();
            $("#hs_currentschoolattendancedetails").closest("td").hide();

            //$("#ServiceOutletsReferredToInTab").closest("td").hide();

            //$("#hs_sourceofview").closest("td").hide();
            //$("#hs_childyoungpersonsownview").closest("td").show();
            $("#hs_culturalidentity").closest("td").show();
            $("#hs_servicecentre").closest("td").show();
            $("#hs_referralcompletedby").closest("td").show();
            $("#hs_category").closest("td").show();
            $("#hs_requestingserviceprovider").closest("td").show();
            $("#hs_schoolkindydaycarename").closest("td").show();
            $("#hs_casemanagerchildsafetyofficer").closest("td").show();
            $("#hs_carearrangementtype").closest("td").show();
            $("#hs_referralreason").closest("td").show();
            $("#hs_alledgedabusetype").closest("td").show();
            $("#hs_referralrationale").closest("td").show();
            $("#hs_startdate").closest("td").show();
            $("#hs_enddate").closest("td").show();
            $("#hs_explanation").closest("td").show();
            $("#hs_partofasiblinggroup").closest("td").show();
            $("#hs_narrative").closest("td").show();
            $("#hs_ethnicity").closest("td").show();
            $("#hs_attendingschoolkindyordaycare").closest("td").show();
            $("#hs_grade").closest("td").show();
            $("#hs_locationaddress").closest("td").show();
            $("#hs_doesthechildhaveadisability").closest("td").show();
            // $("#hs_requestingserviceprovider").closest("td").show();
            $("#hs_sex").closest("td").show();
            $("#hs_secondarydisabilitydiagnosis").closest("td").show();
            $("#hs_primarydisabilitydiagnosis").closest("td").show();
            $("#hs_doesthechildhaveandisplan").closest("td").hide();
            $("#hs_ndisplanenddate").closest("td").hide();
            $("#hs_positivebehavioursupportplan").closest("td").hide();


            $("#hs_photograph").closest("td").hide();
            $("#Alerts").hide();
            $("#Attachments").hide();




        }


    }, 1000);
}

function hideshowAlerts() {
    var alertType = $("#hs_alerttype").val();
    $("#WebResource_RedAlertForSucide").hide();
    $("#WebResource_YellowAlertforYJ").hide();
    $("#WebResource_PurpleAlertForCS").hide();
    $("#WebResource_YellowPurpleAlert").hide();
    $("#WebResource_RedYellowAlert").hide();
    $("#WebResource_RedPurpleAlert").hide();
    $("#WebResource_AllAlert").hide();

    switch (alertType) {

        case "717710000":
            $("#WebResource_RedAlertForSucide").show();
            break;
        case "717710001":
            $("#WebResource_PurpleAlertForCS").show();
            break;
        case "717710002":
            $("#WebResource_YellowAlertforYJ").show();
            break;
        case "717710003":
            //$("#WebResource_RedPurpleAlert").show();
            $("#WebResource_RedAlertForSucide").show();
            $("#WebResource_PurpleAlertForCS").show();
            break;
        case "717710004":
            //$("#WebResource_RedYellowAlert").show();
            $("#WebResource_RedAlertForSucide").show();
            $("#WebResource_YellowAlertforYJ").show();

            break;
        case "717710005":
            //$("#WebResource_YellowPurpleAlert").show();
            $("#WebResource_YellowAlertforYJ").show();
            $("#WebResource_PurpleAlertForCS").show();
            break;
        case "717710006":
            //$("#WebResource_AllAlert").show();
            $("#WebResource_RedAlertForSucide").show();
            $("#WebResource_YellowAlertforYJ").show();
            $("#WebResource_PurpleAlertForCS").show();
            break;

        default: break;
    }
}

function saftyRiskAlerts() {

    var aditioanAlertField = $("#hs_additionalalerts");

    var yes = $("#hs_referraldetpossiblesafetyrisk_1").is(":checked");
    if (yes == true) {

        //$("#WebResource_redalert").closest("tr").show();
        // $("#WebResource_greenalert").closest("tr").show();

        var allergy = $("#hs_allergiesorintolerances").val();

        if (allergy == 1) {
            //show both values in additioanl allergy
            $("#hs_additionalalerts").val("717710002");
        }
        else {
            //show Safety Risk values in additioanl allergy 717710000
            $("#hs_additionalalerts").val("717710000");
        }
    }
    else {

        //$("#WebResource_redalert").closest("tr").hide();
        // $("#WebResource_greenalert").closest("tr").hide();
        var allergy = $("#hs_allergiesorintolerances").val();

        if (allergy == 1) {
            //show Medical in additioanl allergy
            $("#hs_additionalalerts").val("717710001");
        }
        else {
            // Remove  values in additioanl allergy
            //$("#hs_additionalalerts").val(null);
        }
    }
}

function allergyAlerts() {
    var aditioanAlertField = $("#hs_additionalalerts");
    //alert("AllergyChange");
    var allergy = $("#hs_allergiesorintolerances").val();
    if (allergy == 1) {
        //$("#WebResource_yellowwalert").closest("tr").show();
        // $("#WebResource_bluealert").closest("tr").show();

        var yes = $("#hs_referraldetpossiblesafetyrisk_1").is(":checked");
        if (yes == true) {
            //show both values in additioanl allergy
            $("#hs_additionalalerts").val("717710002");
        }
        else {
            //show MEdical values in additioanl allergy
            $("#hs_additionalalerts").val("717710001");
        }
    }
    else {
        //("#WebResource_yellowwalert").closest("tr").show();
        // $("#WebResource_bluealert").closest("tr").hide();
        var no = $("#hs_possiblesafetyrisk_0").is(":checked");
        var yes = $("#hs_possiblesafetyrisk_1").is(":checked");
        if (yes == true) {
            //show Safety RIsk values in additioanl allergy
            $("#hs_additionalalerts").val("717710000");
        }
        else {
            // Remove all values in additioanl allergy
            //$("#hs_additionalalerts").val(null);
        }
    }
}

function childDisablity() {
    //debugger;
    //how hide on the basis of child disablity
    var _disablity = $("#hs_doesthechildhaveadisability").val();
    if (_disablity == 1) {

        $("#hs_secondarydisabilitydiagnosis").closest("td").show();
        //$("#hs_primarydisabilitydiagnosis").closest("td").show();
    }

    else {

        //$("#hs_primarydisabilitydiagnosis").closest("td").hide();
        $("#hs_secondarydisabilitydiagnosis").closest("td").hide();
        $("#hs_secondarydisabilitydiagnosis").val(null);

    }
}

function secondchildDisablity() {
    //debugger;
    //how hide on the basis of child disablity
    var _secondDisablity = $("#hs_secondarydisabilitydiagnosis").val();

    if (_secondDisablity.length != 0) {
        //alert("show");
        $("#hs_doesthechildhaveandisplan").closest("td").show();
    }
    else {
        //alert("hide");
        $("#hs_doesthechildhaveandisplan").closest("td").hide()
    }

}

function planyes() {
    //how hide on the basis of child disablity
    var disyes = $("#hs_doesthechildhaveandisplan").val();
    if (disyes == 1) {

        //$("#hs_secondarydisabilitydiagnosis").closest("td").show();
        $("#hs_ndisnumber").closest("td").show();
        $("#hs_ndisplanenddate").closest("td").show();
        $("#hs_ndisplanreviewdate").closest("td").show();
        $("#hs_ndispbsp").closest("td").show();
    }

    else {

        $("#hs_ndisnumber").closest("td").hide();
        $("#hs_ndisplanenddate").closest("td").hide();
        $("#hs_ndisplanreviewdate").closest("td").hide();
        $("#hs_ndispbsp").closest("td").hide();

    }
}

function ndlsYes() {
    //debugger;
    var _childStrength = $("#hs_childstrengthsneedsassessment").val();

    if (_childStrength.length > 0) {
        $("#hs_caseplan").closest("td").show();
    }
    else {
        $("#hs_caseplan").closest("td").hide()
    }

}
function casePlan() {
    //debugger;
    var _casePlan = $("#hs_caseplan").val();

    if (_casePlan.length > 0) {
        $("#hs_ndisplan").closest("td").show();
    }
    else {
        $("#hs_ndisplan").closest("td").hide()
    }

}

function reviewReport() {
    //debugger;
    var _disability = $("#hs_doesthechildhaveandisplan").val();
    var _ndisplan = $("#hs_doesthechildhaveadisability").val();

    if (_disability == 1 && _ndisplan == 1) {
        $("#hs_evolvecaseplanorreviewreport").closest("td").show();
    }
    else {
        $("#hs_evolvecaseplanorreviewreport").closest("td").hide()
    }
}

function trsreferral() {
    //debugger;
    //var aditioanAlertField = $("#hs_additionalalerts");
    var no = $("#hs_eligiblefortrs_0").is(":checked");
    var yes = $("#hs_eligiblefortrs_1").is(":checked");
    if (yes == true) {
        $("#hs_evolvereferralform").closest("td").show();
    }
    else {
        $("#hs_evolvereferralform").closest("td").hide();
    }
}

function collapsetabs() {

    debugger;
    // Collapsible tabs for Summary Information Tab (change the tab name in your case)
    //$('h2:contains("Summary")').html("Summary <span id='collapseId' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandId' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Support Needs Tab (change the tab name in your case)
    $('h2:contains("My Support Needs")').html("My Support Needs <span id='collapseIdHI' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdHI' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    // Collapsible tabs for Information Purpose Tab (change the tab name in your case)
    $('h2:contains("My Health Information")').html("My Health Information <span id='collapseIdIP' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdIP' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    $('h2:contains("Export for Service Provider / Carer")').html("Export for Service Provider / Carer <span id='collapseIdEX' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdXE' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    debugger;
    // Collapsible tabs for Officers Details Tab (change the tab name in your case)
    $('h2:contains("My Demographic Details")').html("My Demographic Details <span id='collapseIdOD' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdOD' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    debugger;
    // Collapsible tabs for Service Outlets Referred To (change the tab name in your case)
    $('h2:contains("Service Outlets Referred To")').html("Service Outlets Referred To <span id='collapsesop' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdsop' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for CYP Profile (change the tab name in your case)
    $('h2:contains("CYP Profile")').html("CYP Profile <span id='collapseIdAR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdAR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Referral Constraints (change the tab name in your case)
    $('h2:contains("Referral Constraints")').html("Referral Constraints <span id='collapseIdPG' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdPG' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Child Protection and Care Arrangement History (change the tab name in your case)
    $('h2:contains("Child Protection and Care Arrangement History")').html("Child Protection and Care Arrangement History <span id='collapseIdSF' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdSF' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Cultural Details (change the tab name in your case)
    $('h2:contains("My Cultural Details")').html("My Cultural Details <span id='collapseIdSH' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdSH' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Disability Details (change the tab name in your case)
    $('h2:contains("My Disability Details")').html("My Disability Details <span id='collapseIdSI' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdSI' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Life Skills, Likes and Dislikes (change the tab name in your case)
    $('h2:contains("My Life Skills, Likes and Dislikes")').html("My Life Skills, Likes and Dislikes <span id='collapseIdUD' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdUD' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Referral Response(change the tab name in your case)
    $('h2:contains("Referral Response")').html("Referral Response <span id='collapseIdMU' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdMU' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Offers(change the tab name in your case)
    $('h2:contains("Offers")').html("Offers <span id='collapseIdOffers' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdOffers' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Adoption Details (change the tab name in your case)
    $('h2:contains("Adoption Details")').html("Adoption Details <span id='collapseIdTO' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdTO' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    // Collapsible tabs for Current Intervention (change the tab name in your case)
    $('h2:contains("Current Intervention")').html("Current Intervention <span id='collapseIdJO' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdJO' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Care Arrangement Preferences (change the tab name in your case)
    $('h2:contains("My Care Arrangement Preferences")').html("My Care Arrangement Preferences <span id='collapseIdTY' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdTY' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Referral Details (change the tab name in your case)
    $('h2:contains("Referral Details")').html("Referral Details <span id='collapseIdGD' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdGD' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for PSU Details - Possible Delegated Officer (change the tab name in your case)
    $('h2:contains("PSU Details")').html("PSU Details <span id='collapseIdLR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdLR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    // Collapsible tabs for My Family Contact Arrangements (change the tab name in your case)
    $('h2:contains("My Family Contact Arrangements")').html("My Family Contact Arrangements <span id='collapseIdML' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdML' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Relationships (change the tab name in your case)
    $('h2:contains("My Relationships")').html("My Relationships <span id='collapseIdAJ' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdAJ' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Current Trauma Based Behaviours (change the tab name in your case)
    $('h2:contains("My Current Trauma Based Behaviours")').html("My Current Trauma Based Behaviours <span id='collapseIdKE' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdKE' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Education / Day Care Details (change the tab name in your case)
    $('h2:contains("My Education / Day Care Details")').html("My Education / Day Care Details <span id='collapseIdCA' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdCA' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Appointments and Regular Activities (change the tab name in your case)
    $('h2:contains("My Appointments and Regular Activities")').html("My Appointments and Regular Activities <span id='collapseIdKR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdKR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    // Collapsible tabs for My Appointments and Regular Activities (change the tab name in your case)
    $('h2:contains("My Employment Details")').html("My Employment Details <span id='collapseIdIG' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdIG' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Youth or Restorative Justice Information(change the tab name in your case)
    $('h2:contains("My Youth or Restorative Justice Information")').html("My Youth or Restorative Justice Information <span id='collapseIdRR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdRR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Routine Information(change the tab name in your case)
    $('h2:contains("My Routine Information")').html("My Routine Information <span id='collapseIdLP' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdLP' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for TRS Stakeholder Consultation (change the tab name in your case)
    $('h2:contains("TRS Stakeholder Consultation")').html("TRS Stakeholder Consultation <span id='collapseIdPR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdPR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for CFR outstanding question about status vs BPF bar (change the tab name in your case)
    $('h2:contains("CFR outstanding question about status vs BPF bar")').html("CFR outstanding question about status vs BPF bar <span id='collapseIdMO' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdMO' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Attachments (change the tab name in your case)
    $('h2:contains("Attachments")').html("Attachments <span id='collapseIdPK' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdPK' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    // Collapsible tabs for Current Trauma Behaviours : Reported Behaviour (change the tab name in your case)
    $('h2:contains("Current Trauma Behaviours : Reported Behaviour")').html("Current Trauma Behaviours : Reported Behaviour <span id='collapseIdPZ' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdPZ' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");
    debugger;

    //// Summary Tab

    //// Hide Collapse Icon on load
    //$('#expandId').hide();
    //$("div[data-name='Summary']").fadeOut();

    //// Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    //$("#collapseId").click(function () {

    //    $('#expandId').show();
    //    $('#collapseId').hide();
    //    $("div[data-name='Summary']").fadeIn(1000);
    //});

    //// Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    //$("#expandId").click(function () {

    //    $('#collapseId').show();
    //    $('#expandId').hide();
    //    $("div[data-name='Summary']").fadeOut();
    //});

    // My Support Needs Tab

    // Hide Collapse Icon on load
    $('#expandIdHI').hide();
    $("div[data-name='My Support Needs']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdHI").click(function () {

        $('#expandIdHI').show();
        $('#collapseIdHI').hide();
        $("div[data-name='My Support Needs']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdHI").click(function () {

        $('#collapseIdHI').show();
        $('#expandIdHI').hide();
        $("div[data-name='My Support Needs']").fadeOut();
    });

    // My Health Information  Tab

    // Hide Collapse Icon on load
    $('#expandIdIP').hide();
    $("div[data-name='My Health Information']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdIP").click(function () {

        $('#expandIdIP').show();
        $('#collapseIdIP').hide();
        $("div[data-name='My Health Information']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdIP").click(function () {

        $('#collapseIdIP').show();
        $('#expandIdIP').hide();
        $("div[data-name='My Health Information']").fadeOut();
    });

    // Hide Collapse Icon on load
    $('#expandIdXE').hide();
    $("div[data-name='tab_30']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdEX").click(function () {

        $('#expandIdXE').show();
        $('#collapseIdEX').hide();
        $("div[data-name='tab_30']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdXE").click(function () {

        $('#collapseIdEX').show();
        $('#expandIdXE').hide();
        $("div[data-name='tab_30']").fadeOut();
    });

    // Offers Tab

    // Hide Collapse Icon on load
    $('#expandIdOffers').hide();
    $("div[data-name='Offers']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdOffers").click(function () {

        $('#expandIdOffers').show();
        $('#collapseIdOffers').hide();
        $("div[data-name='Offers']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdOffers").click(function () {

        $('#collapseIdOffers').show();
        $('#expandIdOffers').hide();
        $("div[data-name='Offers']").fadeOut();
    });

    //My Demographic Details Details Tab
    debugger;
    // Hide Collapse Icon on load
    $('#expandIdOD').hide();
    $("div[data-name='My Demographic Details']").fadeOut();

    debugger;
    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdOD").click(function () {
        debugger;
        $('#expandIdOD').show();
        $('#collapseIdOD').hide();
        $("div[data-name='My Demographic Details']").fadeIn(1000);
    });


    //Service Outlets Referred To Tab
    debugger;
    // Hide Collapse Icon on load
    $('#expandIdsop').hide();
    $("div[data-name='Service Outlets Referred To']").fadeOut();

    debugger;
    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapsesop").click(function () {
        debugger;
        $('#expandIdsop').show();
        $('#collapsesop').hide();
        $("div[data-name='Service Outlets Referred To']").fadeIn(1000);
    });

    debugger;
    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdOD").click(function () {
        debugger;
        $('#collapseIdOD').show();
        $('#expandIdOD').hide();
        $("div[data-name='My Demographic Details']").fadeOut();
    });

    debugger;
    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdsop").click(function () {
        debugger;
        $('#collapsesop').show();
        $('#expandIdsop').hide();
        $("div[data-name='Service Outlets Referred To']").fadeOut();
    });


    // CYP Profile Tab

    // Hide Collapse Icon on load
    $('#expandIdAR').hide();
    $("div[data-name='CYP Profile']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdAR").click(function () {

        $('#expandIdAR').show();
        $('#collapseIdAR').hide();
        $("div[data-name='CYP Profile']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdAR").click(function () {

        $('#collapseIdAR').show();
        $('#expandIdAR').hide();
        $("div[data-name='CYP Profile']").fadeOut();
    });

    // Referral Constraints Tab

    // Hide Collapse Icon on load
    $('#expandIdPG').hide();
    $("div[data-name='Referral Constraints']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdPG").click(function () {

        $('#expandIdPG').show();
        $('#collapseIdPG').hide();
        $("div[data-name='Referral Constraints']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdPG").click(function () {

        $('#collapseIdPG').show();
        $('#expandIdPG').hide();
        $("div[data-name='Referral Constraints']").fadeOut();
    });

    // Child Protection and Care Arrangement History Tab

    // Hide Collapse Icon on load
    $('#expandIdSF').hide();
    $("div[data-name='Child Protection and Care Arrangement History']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdSF").click(function () {

        $('#expandIdSF').show();
        $('#collapseIdSF').hide();
        $("div[data-name='Child Protection and Care Arrangement History']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdSF").click(function () {

        $('#collapseIdSF').show();
        $('#expandIdSF').hide();
        $("div[data-name='Child Protection and Care Arrangement History']").fadeOut();
    });

    // My Cultural Details Tab

    // Hide Collapse Icon on load
    $('#expandIdSH').hide();
    $("div[data-name='My Cultural Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdSH").click(function () {

        $('#expandIdSH').show();
        $('#collapseIdSH').hide();
        $("div[data-name='My Cultural Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdSH").click(function () {

        $('#collapseIdSH').show();
        $('#expandIdSH').hide();
        $("div[data-name='My Cultural Details']").fadeOut();
    });

    // My Disability Details Tab

    // Hide Collapse Icon on load
    $('#expandIdSI').hide();
    $("div[data-name='My Disability Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdSI").click(function () {

        $('#expandIdSI').show();
        $('#collapseIdSI').hide();
        $("div[data-name='My Disability Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdSI").click(function () {

        $('#collapseIdSI').show();
        $('#expandIdSI').hide();
        $("div[data-name='My Disability Details']").fadeOut();
    });

    // My Life Skills, Likes and Dislikes Tab

    // Hide Collapse Icon on load
    $('#expandIdUD').hide();
    $("div[data-name='My Life Skills, Likes and Dislikes']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdUD").click(function () {

        $('#expandIdUD').show();
        $('#collapseIdUD').hide();
        $("div[data-name='My Life Skills, Likes and Dislikes']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdUD").click(function () {

        $('#collapseIdUD').show();
        $('#expandIdUD').hide();
        $("div[data-name='My Life Skills, Likes and Dislikes']").fadeOut();
    });

    // Referral Responses Tab

    // Hide Collapse Icon on load
    $('#expandIdMU').hide();
    $("div[data-name='Referral Response']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdMU").click(function () {

        $('#expandIdMU').show();
        $('#collapseIdMU').hide();
        $("div[data-name='Referral Response']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdMU").click(function () {

        $('#collapseIdMU').show();
        $('#expandIdMU').hide();
        $("div[data-name='Referral Response']").fadeOut();
    });

    // Adoption Details Tab

    // Hide Collapse Icon on load
    $('#expandIdTO').hide();
    $("div[data-name='Adoption Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdTO").click(function () {

        $('#expandIdTO').show();
        $('#collapseIdTO').hide();
        $("div[data-name='Adoption Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdTO").click(function () {

        $('#collapseIdTO').show();
        $('#expandIdTO').hide();
        $("div[data-name='Adoption Details']").fadeOut();
    });


    // Referral Responses Tab

    // Hide Collapse Icon on load
    $('#expandIdMU').hide();
    $("div[data-name='Referral Response']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdMU").click(function () {

        $('#expandIdMU').show();
        $('#collapseIdMU').hide();
        $("div[data-name='Referral Response']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdMU").click(function () {

        $('#collapseIdMU').show();
        $('#expandIdMU').hide();
        $("div[data-name='Referral Response']").fadeOut();
    });

    // Current Intervention Tab

    // Hide Collapse Icon on load
    $('#expandIdJO').hide();
    $("div[data-name='Current Intervention']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdJO").click(function () {

        $('#expandIdJO').show();
        $('#collapseIdJO').hide();
        $("div[data-name='Current Intervention']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdJO").click(function () {

        $('#collapseIdJO').show();
        $('#expandIdJO').hide();
        $("div[data-name='Current Intervention']").fadeOut();
    });

    // My Care Arrangement Preferences Tab

    // Hide Collapse Icon on load
    $('#expandIdTY').hide();
    $("div[data-name='My Care Arrangement Preferences']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdTY").click(function () {

        $('#expandIdTY').show();
        $('#collapseIdTY').hide();
        $("div[data-name='My Care Arrangement Preferences']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdTY").click(function () {

        $('#collapseIdTY').show();
        $('#expandIdTY').hide();
        $("div[data-name='My Care Arrangement Preferences']").fadeOut();
    });


    // My Care Arrangement Preferences Tab

    // Hide Collapse Icon on load
    $('#expandIdTY').hide();
    $("div[data-name='My Care Arrangement Preferences']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdTY").click(function () {

        $('#expandIdTY').show();
        $('#collapseIdTY').hide();
        $("div[data-name='My Care Arrangement Preferences']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdTY").click(function () {

        $('#collapseIdTY').show();
        $('#expandIdTY').hide();
        $("div[data-name='My Care Arrangement Preferences']").fadeOut();
    });

    // Referral Details Tab

    // Hide Collapse Icon on load
    $('#expandIdGD').hide();
    $("div[data-name='Referral Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdGD").click(function () {

        $('#expandIdGD').show();
        $('#collapseIdGD').hide();
        $("div[data-name='Referral Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdGD").click(function () {

        $('#collapseIdGD').show();
        $('#expandIdGD').hide();
        $("div[data-name='Referral Details']").fadeOut();
    });

    // PSU Details - Possible Delegated Officer Tab

    // Hide Collapse Icon on load
    $('#expandIdLR').hide();
    $("div[data-name='PSU Details - Possible Delegated Officer']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdLR").click(function () {

        $('#expandIdLR').show();
        $('#collapseIdLR').hide();
        $("div[data-name='PSU Details - Possible Delegated Officer']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdLR").click(function () {

        $('#collapseIdLR').show();
        $('#expandIdLR').hide();
        $("div[data-name='PSU Details - Possible Delegated Officer']").fadeOut();
    });

    // My Family Contact Arrangements Tab

    // Hide Collapse Icon on load
    $('#expandIdML').hide();
    $("div[data-name='My Family Contact Arrangements']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdML").click(function () {

        $('#expandIdML').show();
        $('#collapseIdML').hide();
        $("div[data-name='My Family Contact Arrangements']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdML").click(function () {

        $('#collapseIdML').show();
        $('#expandIdML').hide();
        $("div[data-name='My Family Contact Arrangements']").fadeOut();
    });

    // My Relationships Tab

    // Hide Collapse Icon on load
    $('#expandIdAJ').hide();
    $("div[data-name='My Relationships']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdAJ").click(function () {

        $('#expandIdAJ').show();
        $('#collapseIdAJ').hide();
        $("div[data-name='My Relationships']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdAJ").click(function () {

        $('#collapseIdAJ').show();
        $('#expandIdAJ').hide();
        $("div[data-name='My Relationships']").fadeOut();
    });

    // My Current Trauma Based Behaviours Tab

    // Hide Collapse Icon on load
    $('#expandIdKE').hide();
    $("div[data-name='My Current Trauma Based Behaviours']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdKE").click(function () {

        $('#expandIdKE').show();
        $('#collapseIdKE').hide();
        $("div[data-name='My Current Trauma Based Behaviours']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdKE").click(function () {

        $('#collapseIdKE').show();
        $('#expandIdKE').hide();
        $("div[data-name='My Current Trauma Based Behaviours']").fadeOut();
    });

    // My Education / Day Care Details Tab

    // Hide Collapse Icon on load
    $('#expandIdCA').hide();
    $("div[data-name='My Education / Day Care Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdCA").click(function () {

        $('#expandIdCA').show();
        $('#collapseIdCA').hide();
        $("div[data-name='My Education / Day Care Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdCA").click(function () {

        $('#collapseIdCA').show();
        $('#expandIdCA').hide();
        $("div[data-name='My Education / Day Care Details']").fadeOut();
    });

    // My Employment Details Tab

    // Hide Collapse Icon on load
    $('#expandIdIG').hide();
    $("div[data-name='My Employment Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdIG").click(function () {

        $('#expandIdIG').show();
        $('#collapseIdIG').hide();
        $("div[data-name='My Employment Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdIG").click(function () {

        $('#collapseIdIG').show();
        $('#expandIdIG').hide();
        $("div[data-name='My Employment Details']").fadeOut();
    });

    // My Youth or Restorative Justice Information Tab

    // Hide Collapse Icon on load
    $('#expandIdRR').hide();
    $("div[data-name='My Youth or Restorative Justice Information']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdRR").click(function () {

        $('#expandIdRR').show();
        $('#collapseIdRR').hide();
        $("div[data-name='My Youth or Restorative Justice Information']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdRR").click(function () {

        $('#collapseIdRR').show();
        $('#expandIdRR').hide();
        $("div[data-name='My Youth or Restorative Justice Information']").fadeOut();
    });

    // My Appointments and Regular Activities Tab

    // Hide Collapse Icon on load
    $('#expandIdKR').hide();
    $("div[data-name='tab_29']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdKR").click(function () {

        $('#expandIdKR').show();
        $('#collapseIdKR').hide();
        $("div[data-name='tab_29']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdKR").click(function () {

        $('#collapseIdKR').show();
        $('#expandIdKR').hide();
        $("div[data-name='tab_29']").fadeOut();
    });

    // My Routine Information Tab

    // Hide Collapse Icon on load
    $('#expandIdLP').hide();
    $("div[data-name='My Routine Information']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdLP").click(function () {

        $('#expandIdLP').show();
        $('#collapseIdLP').hide();
        $("div[data-name='My Routine Information']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdLP").click(function () {

        $('#collapseIdLP').show();
        $('#expandIdLP').hide();
        $("div[data-name='My Routine Information']").fadeOut();
    });

    // TRS Stakeholder Consultation Tab

    // Hide Collapse Icon on load
    $('#expandIdPR').hide();
    $("div[data-name='TRS Stakeholder Consultation']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdPR").click(function () {

        $('#expandIdPR').show();
        $('#collapseIdPR').hide();
        $("div[data-name='TRS Stakeholder Consultation']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdPR").click(function () {

        $('#collapseIdPR').show();
        $('#expandIdPR').hide();
        $("div[data-name='TRS Stakeholder Consultation']").fadeOut();
    });


    // CFR outstanding question about status vs BPF bar Tab
    // Hide Collapse Icon on load
    $('#expandIdMO').hide();
    $("div[data-name='CFR outstanding question about status vs BPF bar']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdMO").click(function () {

        $('#expandIdMO').show();
        $('#collapseIdMO').hide();
        $("div[data-name='CFR outstanding question about status vs BPF bar']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdMO").click(function () {

        $('#collapseIdMO').show();
        $('#expandIdMO').hide();
        $("div[data-name='CFR outstanding question about status vs BPF bar']").fadeOut();
    });


    // Attachments Tab
    // Hide Collapse Icon on load
    $('#expandIdPK').hide();
    $("div[data-name='Attachments']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdPK").click(function () {

        $('#expandIdPK').show();
        $('#collapseIdPK').hide();
        $("div[data-name='Attachments']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdPK").click(function () {

        $('#collapseIdPK').show();
        $('#expandIdPK').hide();
        $("div[data-name='Attachments']").fadeOut();
    });

    // Current Trauma Behaviours : Reported Behaviour Tab
    // Hide Collapse Icon on load
    $('#expandIdPZ').hide();
    $("div[data-name='Current Trauma Behaviours : Reported Behaviour']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdPZ").click(function () {

        $('#expandIdPZ').show();
        $('#collapseIdPZ').hide();
        $("div[data-name='Current Trauma Behaviours : Reported Behaviour']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdPZ").click(function () {

        $('#collapseIdPZ').show();
        $('#expandIdPZ').hide();
        $("div[data-name='Current Trauma Behaviours : Reported Behaviour']").fadeOut();
    });
$.each($("span.glyphicon"), function (i, item) {
    $(item).attr("tabindex","0");
});

$("span.glyphicon").on('keypress',function(e) {
    if(e.which == 13||e.which == 32) {
      $(this).click();
    }
});

};

function notificationonload() {
    var cul = $("#hs_culturalidentity").val();
    if ((cul == 717710001) || (cul == 717710004) || (cul == 717710000)) {
        alert("The subject child has identified as Aboriginal or Torres Strait Islander. The Aboriginal and Torres Strait Islander Child Placement Principle recognises the importance of connections to family, community, culture and country. Active efforts in satisfying these principles should be made and documented.");
    }
}

// Added on 23-01-2020 for PDF print by Alok
var htmlVal = "<div>NA</div>";
$("#hs_htmlcontent").ready(function () {
    htmlVal = $("#hs_htmlcontent").text();
    $("#hs_htmlcontent").closest("td").hide();
});
$("#hs_ndisplan").ready(function () {
    // Add field id
    //<div><input type='button' value='Print' onclick='window.print()'></input></div>" +

    //Hide Add File and Folder 
    var btnAddFile = $('.add-file');
    var btnAddFolder = $('.add-folder');
    if (btnAddFile && btnAddFolder) {
        btnAddFile.hide();
        btnAddFolder.hide();
        $("#hs_ndisplan").hide(); $("#hs_ndisplan_label").hide();
    }
    var formattedHtml = htmlVal;

    // Add Generate PDF button on load after 
    var btnPrint = $('<button/>').attr({ id: 'PrintPDF', style: 'margin:10px 0px;' });
    //$("#hs_childstrengthsneedsassessment").after(btnPrint); id="hs_evolvecaseplanorreviewreport_label"
    $("#hs_ndisplan").after(btnPrint);
    $("#PrintPDF").after("<br>");
    $("#PrintPDF").after("<br>"); $("#PrintPDF").after("<br>");
    $("#PrintPDF").text("Download CSNA Document");
    $("#PrintPDF").bind("click", function () {

        var params = [
            'height=' + screen.height,
            'width=' + screen.width,
            'fullscreen=yes' // only works in IE, but here for completeness
        ].join(',');
        // and any other options from
        // https://developer.mozilla.org/en/DOM/window.open

        //debugger;
        //"width=600, height=400, scrollbars=yes"
        var w = window.open("", "_blank", params);
        var $w = $(w.document.body);
        $w.html(formattedHtml);


        //window.history.back();
        //w.moveTo(0,0);
    });

});