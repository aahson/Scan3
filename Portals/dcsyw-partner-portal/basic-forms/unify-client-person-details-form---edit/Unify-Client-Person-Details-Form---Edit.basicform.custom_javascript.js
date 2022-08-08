$(document).ready(function(){
    //Web API ajax wrapper
	(function(webapi, $){
		function safeAjax(ajaxOptions) {
			var deferredAjax = $.Deferred();
			shell.getTokenDeferred().done(function (token) {
				// add headers for AJAX
				if (!ajaxOptions.headers) {
					$.extend(ajaxOptions, {
						headers: {
							"__RequestVerificationToken": token
						}
					});
				} else {
					ajaxOptions.headers["__RequestVerificationToken"] = token;
				}
				$.ajax(ajaxOptions)
					.done(function(data, textStatus, jqXHR) {
						validateLoginSession(data, textStatus, jqXHR, deferredAjax.resolve);
					}).fail(deferredAjax.reject); //AJAX
			}).fail(function () {
				deferredAjax.rejectWith(this, arguments); /*on token failure pass the token AJAX and args*/
			});
			return deferredAjax.promise();
		}
		webapi.safeAjax = safeAjax;
	})(window.webapi = window.webapi || {}, jQuery);


    //Applicaton ajax wrapper 
    function appAjax(processingMsg, ajaxOptions) {
      return webapi.safeAjax(ajaxOptions)
        .fail(function(response) {
          if (!!response && !!response.responseJSON) {
            console.log("Error: " + JSON.stringify(response.responseJSON))
          } else {
            console.log("Error: Web API is not available... ")
          }
        });
    }
	
	function getConfigSync(name)
	{
		return appAjax('Loading...', {
			type: "GET",
			url: "/_api/hs_parameters?$select=hs_value&$filter=hs_name eq '" + name + "'",
			contentType: "application/json"
		});
	}
	
	// Create a button at the bottom of the div; data-name="SUMMARY_TAB"
	var div = document.querySelector('[data-name="SUMMARY_TAB"]');
	if(!!div) {
		//  Create an encapsulating div and place at the bottom of the SUMMARY_TAB section
		var buttonDiv = document.createElement('div');
		buttonDiv.classList.add('form-action-container-left');
		div.appendChild(buttonDiv);
		
		// Create the button
		var buttonEl = document.createElement('input');
		buttonEl.setAttribute('type', 'button');
		buttonEl.setAttribute('id', 'CaseDetailsButton');
		buttonEl.setAttribute('name', 'CaseDetailsButton');
		buttonEl.setAttribute('value', 'Unify and STIS History');
		buttonEl.setAttribute('title', 'Submit');
		buttonEl.classList.add('btn');
		buttonEl.classList.add('btn-primary');
		buttonEl.classList.add('button');
		buttonEl.classList.add('submit-btn');
		buttonEl.onclick = function(event) { 
			clearIsDirty();
			this.value = 'Processing...';
			
			event.preventDefault(); // cancel default behavior
		
			try {
				var personId = $("#hs_personid").val();
				
				var btn = this;
				getConfigSync('CSP_EXTENSION_APP_BASE_URL').done(function(data) {
					if(!!data && !!data.value && data.value.length > 0 && !!data.value[0]) {
						var extensionsURL = data.value[0].hs_value;
						
						//Build the query string and encode the URI
						var appExtensionUrl = extensionsURL + "/case-list?personId=" + personId;

						// Open extension app in a new tab
						window.open(appExtensionUrl, '_blank');
					}
					btn.value = 'Unify and STIS History';
				});
				
			} catch (err)
			{
				console.log(`Something went wrong opening the Case Details link. Error: ${JSON.stringify(err)}.`);
			}
		};
		buttonDiv.appendChild(buttonEl);
	}
});