$(document).ready(function () {
    $('textarea').attr("rows","7");    
    $("legend.section-title").css("font-weight","bold");
    $("legend.section-title").click(function(){ $(this).parent().children('table.section').toggle();});
    $("h2.tab-title").append("<svg style='float:right;padding-right:20px; width='1em' height='1em' viewBox='0 0 16 16' class='bi bi-caret-down-fill' fill='currentColor' xmlns='http://www.w3.org/2000/svg'><path d='M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/></svg>");
    $("h2.tab-title svg").click(function(){
        $(this).parent().next().toggle();

        if( $(this).parent().next().is(":hidden"))
        {
            $(this).removeClass('bi bi-caret-down-fill').addClass('bi bi-caret-up-fill');
            $(this).find("path").attr("d", "M7.247 4.86l-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z");
        }
        else{
            $(this).removeClass('bi bi-caret-up-fill').addClass('bi bi-caret-down-fill');
            $(this).find("path").attr("d", "M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z");
           
        }
        
    });
    $("#hs_culturalprompttext").css("padding-bottom", "0px");
    $("#hs_culturalprompttext").attr("rows", "6");
    $("#hs_culturalprompttext").parent().parent().css("padding-bottom", "0px");
    $("#hs_referralsummaryprompttext").attr("rows", "1");
    $("#hs_referralsummaryprompttext").css("padding-bottom", "0px");
    $("#hs_referralsummaryprompttext").parent().parent().css("padding-bottom", "0px");
    $("#hs_stakeholderprompttext").attr("rows", "3");
    $("#hs_stakeholderprompttext").css("padding-bottom", "0px");
    $("#hs_stakeholderprompttext").parent().parent().css("padding-bottom", "0px");
    $("#hs_keyissueforconsiderationprompttext").attr("rows", "1");
    $("#hs_keyissueforconsiderationprompttext").css("padding-bottom", "0px");
    $("#hs_keyissueforconsiderationprompttext").parent().parent().css("padding-bottom", "0px");
    
    var criteria = $("#hs_referralcriteria").val();
    if(criteria == 717710003)
    {
        $(".section[data-name='Section_CCR']").closest("fieldset").show();   
    }
    else{
        $(".section[data-name='Section_CCR']").closest("fieldset").hide();        
    }
    $("#hs_referralcriteria").change(onCriteriaChange);
});

function onCriteriaChange()
{
    var criteria = $("#hs_referralcriteria").val();
    if(criteria == 717710003)
    {
        $(".section[data-name='Section_CCR']").closest("fieldset").show();   
    }
    else{
        $(".section[data-name='Section_CCR']").closest("fieldset").hide();        
    }
}