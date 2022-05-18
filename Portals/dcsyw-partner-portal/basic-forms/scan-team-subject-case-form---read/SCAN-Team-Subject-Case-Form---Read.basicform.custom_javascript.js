$(document).ready(function (){
   // grab ID of the contact
   var mcId = $("#hs_subjectchild").val();


   if (mcId != null ) {
     var h = $("#subjectperson"),
        newHref = "/Client_Person/?id=" + mcId;
     h.attr("href", newHref);
   }
});