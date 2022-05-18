$('.entitylist').on("loaded", function () {
    debugger;

    $("td[data-attribute*='hs_name']").each(function () {

        var offerid = $(this).closest('tr').attr("data-id");

        var pagewhereToRedirect = "placementoffers";

        var redirect = window.location.href.replace('placementofferslist/', '') + pagewhereToRedirect + "/?id=" + offerid;

        var text = $(this).text();

        $(this).html("<a href=" + redirect + " target='_blank'>" + text + "</a>");

    });


    $("td[data-attribute*='hs_referral']").each(function () {

        //var id = JSON.parse($("td[data-attribute*='hs_referral']").closest('td').attr("data-value")).Id;

        var referralid = JSON.parse($(this).closest('td').attr("data-value")).Id;

        var pagewhereToRedirect = "referralplacementsedit";

        var redirect = window.location.href.replace('placementofferslist/', '') + pagewhereToRedirect + "/?id=" + referralid;

        var text = $(this).text();

        $(this).html("<a href=" + redirect + " target='_blank'>" + text + "</a>");

    });
});