$('#ActivateButton').after('<button id="mybutton" type="button" style="color: rgb(255, 255, 255);background-color: rgb(51, 102, 255);border-color: rgb(51, 102, 255);display: inline-block;margin-bottom: 0px;font-weight: normal;text-align: center;vertical-align: middle;touch-action: manipulation;cursor: pointer;background-image: none;white-space: nowrap;font-size: 15px;line-height: 1.42857;user-select: none;border-width: 1px;border-style: solid;border-color: transparent;border-image: initial;padding: 6px 12px;border-radius: 0px;"><span></span> Custom Button</button>');

$("#mybutton").click(function(){
alert("Perform Action.");
});