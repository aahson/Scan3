$(document).ready(function(){
        var agendatype = $("#hs_agendatype").val();
        if (agendatype == "717710005") {
                $(".section[data-name='CaseInformationSection']").closest("fieldset").hide();
                $(".section[data-name='SubjectChildrenSection']").closest("fieldset").hide();
                $(".section[data-name='ConditionsSection']").closest("fieldset").hide();
                $(".section[data-name='DepartureSection']").closest("fieldset").hide();
                $(".section[data-name='ContactParentSection']").closest("fieldset").hide();
                $(".section[data-name='OutcomeSection']").closest("fieldset").hide();
                $(".section[data-name='AgencyResponseSection']").closest("fieldset").hide();
                $(".section[data-name='DiscussionPoints']").closest("fieldset").show();
        } else {
                $(".section[data-name='CaseInformationSection']").closest("fieldset").show();
                $(".section[data-name='SubjectChildrenSection']").closest("fieldset").show();
                $(".section[data-name='ConditionsSection']").closest("fieldset").show();
                $(".section[data-name='DepartureSection']").closest("fieldset").show();
                $(".section[data-name='ContactParentSection']").closest("fieldset").show();
                $(".section[data-name='OutcomeSection']").closest("fieldset").show();
                $(".section[data-name='AgencyResponseSection']").closest("fieldset").show();
                $(".section[data-name='DiscussionPoints']").closest("fieldset").hide();
        }

        //Show Details of Discussion in agenda item when Meeting Minute Status = Complete or Finalised.
        var meetingminutesstatus= $('#hs_meetingminutesstatus').val();
        if (meetingminutesstatus== "717710001" || meetingminutesstatus== "717710002") {
                $(".section[data-name='DiscussionSection']").closest("fieldset").show();
        }
        else{
                $(".section[data-name='DiscussionSection']").closest("fieldset").hide();
        }
});
