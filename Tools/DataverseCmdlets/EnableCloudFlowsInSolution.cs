using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Management.Automation;

namespace DataverseCmdlets
{
	/// <summary>
	/// Enable all cloud flows in the nominated solution in a Dataverse environment
	/// </summary>
	[Cmdlet(VerbsLifecycle.Enable, "CloudFlowsInSolution")]
	public class EnableCloudFlowsInSolution : CmdletWithCrmServiceClientBase
    {
        
		[Parameter(Mandatory = true)]
        public string SolutionName { get; set; }

		protected override void EndProcessing()
		{
			service?.Dispose();
			base.EndProcessing();
		}

        protected override void CustomLogic()
        {
			//service.OrganizationWebProxyClient.CallerId = ConnectionOwnerId; //why do this? because: https://www.develop1.net/public/post/2021/04/01/connection-references-with-alm-mind-the-gap

			//Activate flows

			var fetchCloudFlow = new FetchExpression($@"<fetch>
			<entity name='workflow'>
			<all-attributes />
			<filter>
				<condition attribute='category' operator='eq' value='5' />  <!-- Modern Flow: https://docs.microsoft.com/en-us/dynamics365/customer-engagement/web-api/workflow?view=dynamics-ce-odata-9 -->
				<condition attribute='statecode' operator='eq' value='0' />  <!--Draft = 0, Activated = 1  -->
			</filter>
			<link-entity name='solutioncomponent' from='objectid' to='workflowid'>
				<link-entity name='solution' from='solutionid' to='solutionid'>
				<filter>
					<condition attribute='uniquename' operator='eq' value='{SolutionName}' />
				</filter>
				</link-entity>
			</link-entity>
			</entity>
			</fetch>");

			var flows = service.RetrieveMultiple(fetchCloudFlow).Entities;

			foreach (var f in flows)
			{
				try
				{
					WriteObject($"Turn on cloud flow {f["name"]} {f.Id}");
					var update = new Entity(f.LogicalName, f.Id);
					update["statecode"] = new OptionSetValue(1);
					service.Update(update);
				}
				catch (Exception ex)
				{
					WriteError(new ErrorRecord(ex, "ERROR TURNING ON THE CLOUD FLOW", default(ErrorCategory), null));
				}
			}
		}
    }
}
