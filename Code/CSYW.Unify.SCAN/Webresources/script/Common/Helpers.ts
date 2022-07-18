namespace Unify.SCAN.Common.Helpers {
    export function OpenAlertDialog(title: string, message: string, confirmButtonLabel: string = "Okay", callBack: Function = function noOp() { }) {
        var alertStrings = { confirmButtonLabel: confirmButtonLabel, text: message, title: title };
        var alertOptions = { width: 640, height: 480, };
        Xrm.Navigation.openAlertDialog(alertStrings, alertOptions).then(
            function (success) {
                callBack();
            },
            function (error) {
                console.log(error.message);
            }
        );
    }
}

