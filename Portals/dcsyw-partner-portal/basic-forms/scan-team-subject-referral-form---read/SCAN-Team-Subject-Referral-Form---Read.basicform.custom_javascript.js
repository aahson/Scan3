$(document).ready(function() {
    var criteria = $("#hs_referralcriteria").val();
    if(criteria == 717710003)
    {
        $(".section[data-name='Section_CCR']").closest("fieldset").show();   
    }
    else{
        $(".section[data-name='Section_CCR']").closest("fieldset").hide();        
    }
    $("#hs_referralcriteria").change(onCriteriaChange);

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

});