$(document).ready(function () {
    
    // Collapsible tabs for Summary Information Tab (change the tab name in your case)
    $('h2:contains("Summary")').html("Summary <span id='collapseId' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandId' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for My Support Needs Tab (change the tab name in your case)
    $('h2:contains("My Support Needs")').html("My Support Needs <span id='collapseIdHI' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdHI' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    // Collapsible tabs for Information Purpose Tab (change the tab name in your case)
    $('h2:contains("My Health Information")').html("My Health Information <span id='collapseIdIP' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdIP' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

    // Collapsible tabs for Officers Details Tab (change the tab name in your case)
    $('h2:contains("My Demographic Details")').html("My Demographic Details <span id='collapseIdOD' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdOD' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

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

// Collapsible tabs for Adoption Details (change the tab name in your case)
    $('h2:contains("Adoption Details")').html("Adoption Details <span id='collapseIdTO' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdTO' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


// Collapsible tabs for Current Intervention (change the tab name in your case)
    $('h2:contains("Current Intervention")').html("Current Intervention <span id='collapseIdJO' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdJO' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for My Care Arrangement Preferences (change the tab name in your case)
    $('h2:contains("My Care Arrangement Preferences")').html("My Care Arrangement Preferences <span id='collapseIdTY' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdTY' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for Referral Details (change the tab name in your case)
    $('h2:contains("Referral Details")').html("Referral Details <span id='collapseIdGD' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdGD' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for PSU Details - Possible Delegated Authority (change the tab name in your case)
    $('h2:contains("PSU Details - Possible Delegated Authority")').html("PSU Details - Possible Delegated Authority <span id='collapseIdLR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdLR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


// Collapsible tabs for My Family Contact Arrangements (change the tab name in your case)
    $('h2:contains("My Family Contact Arrangements")').html("My Family Contact Arrangements <span id='collapseIdML' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdML' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for My Relationships (change the tab name in your case)
    $('h2:contains("My Relationships")').html("My Relationships <span id='collapseIdAJ' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdAJ' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for My Current Trauma Based Behaviours (change the tab name in your case)
    $('h2:contains("My Current Trauma Based Behaviours")').html("My Current Trauma Based Behaviours <span id='collapseIdKE' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdKE' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for My Education / Day Care Details (change the tab name in your case)
    $('h2:contains("My Education / Day Care Details")').html("My Education / Day Care Details <span id='collapseIdCA' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdCA' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for My Appointments and Regular Activities (change the tab name in your case)
    $('h2:contains("My Appointments and Regular Activities")').html("My Education / Day Care Details <span id='collapseIdKR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdKR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


// Collapsible tabs for My Appointments and Regular Activities (change the tab name in your case)
    $('h2:contains("My Employment Details")').html("My Employment Details <span id='collapseIdIG' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdIG' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for My Youth or Restorative / Justice Information(change the tab name in your case)
    $('h2:contains("My Youth or Restorative / Justice Information")').html("My Youth or Restorative / Justice Information <span id='collapseIdRR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdRR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for My Routine Information(change the tab name in your case)
    $('h2:contains("My Routine Information")').html("My Routine Information <span id='collapseIdLP' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdLP' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for TRS Stakeholder Consultation (change the tab name in your case)
    $('h2:contains("TRS Stakeholder Consultation")').html("TRS Stakeholder Consultation <span id='collapseIdPR' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdPR' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for CFR outstanding question about status vs BPF bar (change the tab name in your case)
    $('h2:contains("CFR outstanding question about status vs BPF bar")').html("CFR outstanding question about status vs BPF bar <span id='collapseIdMO' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdMO' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");

// Collapsible tabs for Attachments (change the tab name in your case)
    $('h2:contains("Attachments")').html("Attachments : Reported Behaviour <span id='collapseIdPK' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdPK' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


// Collapsible tabs for Current Trauma Behaviours : Reported Behaviour (change the tab name in your case)
    $('h2:contains("Current Trauma Behaviours : Reported Behaviour")').html("Current Trauma Behaviours : Reported Behaviour <span id='collapseIdPZ' class='glyphicon glyphicon-triangle-top' style='float: right;margin-top: 2px;margin-right: 4px;'></span><span id='expandIdPZ' class='glyphicon glyphicon-triangle-bottom' style='float: right;margin-top: 2px;margin-right: 4px;'></span>");


    // Summary Tab

    // Hide Collapse Icon on load
    $('#expandId').hide();
    $("div[data-name='Summary']").fadeOut();
    // $('#collapseId').hide();
    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseId").click(function () {

        $('#expandId').show();
        $('#collapseId').hide();
        $("div[data-name='Summary']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandId").click(function () {

        $('#collapseId').show();
        $('#expandId').hide();
        $("div[data-name='Summary']").fadeOut();
    });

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

    //My Demographic Details Details Tab

    // Hide Collapse Icon on load
    $('#expandIdOD').hide();
    $("div[data-name='My Demographic Details']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdOD").click(function () {

       $('#expandIdOD').show();
       $('#collapseIdOD').hide();
        $("div[data-name='My Demographic Details']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdOD").click(function () {

        $('#collapseIdOD').show();
        $('#expandIdOD').hide();
        $("div[data-name='My Demographic Details']").fadeOut();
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
    $("#collapseIdSI").click(function () {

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
	
	// PSU Details - Possible Delegated Authority Tab

    // Hide Collapse Icon on load
    $('#expandIdLR').hide();
    $("div[data-name='PSU Details - Possible Delegated Authority']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdLR").click(function () {

        $('#expandIdLR').show();
        $('#collapseIdLR').hide();
        $("div[data-name='PSU Details - Possible Delegated Authority']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdLR").click(function () {

        $('#collapseIdLR').show();
        $('#expandIdLR').hide();
        $("div[data-name='PSU Details - Possible Delegated Authority']").fadeOut();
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

// My Youth or Restorative / Justice Information Tab

    // Hide Collapse Icon on load
    $('#expandIdRR').hide();
    $("div[data-name='My Youth or Restorative / Justice Information']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdRR").click(function () {

        $('#expandIdRR').show();
        $('#collapseIdRR').hide();
        $("div[data-name='My Youth or Restorative / Justice Information']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdRR").click(function () {

        $('#collapseIdRR').show();
        $('#expandIdRR').hide();
        $("div[data-name='My Youth or Restorative / Justice Information']").fadeOut();
    });
	
	// My Appointments and Regular Activities Tab

    // Hide Collapse Icon on load
    $('#expandIdKR').hide();
    $("div[data-name='My Appointments and Regular Activities']").fadeOut();

    // Show expand icon, hide collapse icon and show respective tab on click of collapse icon
    $("#collapseIdKR").click(function () {

        $('#expandIdKR').show();
        $('#collapseIdKR').hide();
        $("div[data-name='My Appointments and Regular Activities']").fadeIn(1000);
    });

    // Show collapse icon, hide expand icon and show respective tab on click of expand icon 
    $("#expandIdKR").click(function () {

        $('#collapseIdKR').show();
        $('#expandIdKR').hide();
        $("div[data-name='My Appointments and Regular Activities']").fadeOut();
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

});

function notificationonload()
{
    alert("I receive a prompt in Unify portal stating the following: “The subject child/ren are has identified as Aboriginal or Torres Strait Islander. The Aboriginal and Torres Strait Islander Child Placement Principle recognises the importance of connections to family, community, culture and country. Active efforts in satisfying these principles should be made and documented.");
}


