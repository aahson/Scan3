using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System;
using System.Management.Automation;

namespace DataverseCmdlets
{
	/// <summary>
	/// Updates the connection references in a Dataverse environment to use the specified connection
	/// </summary>
    [Cmdlet(VerbsData.Update, "ConnectionReferences")]
	public class UpdateConnectionReferences : CmdletWithCrmServiceClientBase
    {

		[Parameter(Mandatory = true)]
		public string SolutionName { get; set; }

		[Parameter(Mandatory = true)]
		public Guid ConnectionOwnerId { get; set; }

		[Parameter(Mandatory = false)]
		public string ConnectionIdDataverse { get; set; }

		[Parameter(Mandatory = false)]
		public string ConnectionIdDataverseLegacy { get; set; }

		[Parameter(Mandatory = false)]
		public string ConnectionIdOneDriveForBusiness { get; set; }

		[Parameter(Mandatory = false)]
		public string ConnectionIdExcelOnlineForBusiness { get; set; }

		[Parameter(Mandatory = false)]
		public string ConnectionIdSharePoint { get; set; }
		protected override void EndProcessing()
		{
			service?.Dispose();
			base.EndProcessing();
		}

        protected override void CustomLogic()
        {
			service.OrganizationWebProxyClient.CallerId = ConnectionOwnerId; //why do this? because: https://www.develop1.net/public/post/2021/04/01/connection-references-with-alm-mind-the-gap

			//Update connection reference with connector

			Action<string, string> updateConnectionReference = (connectorId, connectionId) =>
			{
				if (string.IsNullOrWhiteSpace(connectionId))
				{
					return;
				}
                else
                {
					WriteObject($"Connection references using CONNECTOR {connectorId} will be updated to use CONNECTIONID {connectionId}, using {ConnectionOwnerId} as the OrganizationWebProxyClient.CallerId");
                }

				var fetchConnRef = new FetchExpression($@"<fetch>
				<entity name='connectionreference' >
					<all-attributes />
					<filter>
						<condition attribute='connectorid' operator='eq' value='{connectorId}' />
					</filter>
					<link-entity name='solutioncomponent' from='objectid' to='connectionreferenceid' >
						<link-entity name='solution' from='solutionid' to='solutionid' >
						<filter>
							<condition attribute='uniquename' operator='eq' value='{SolutionName}' />
						</filter>
						</link-entity>
					</link-entity>
					</entity>
				</fetch>");

				var crs = service.RetrieveMultiple(fetchConnRef).Entities;

				if(crs.Count == 0)
                {
					WriteObject($"- no connection references to update.");
				}

				foreach (var cr in crs)
				{
					try
					{
						WriteObject($"- updating connection on connectionreference {cr["connectionreferencedisplayname"]} {cr.Id}...");
						var update = new Entity(cr.LogicalName, cr.Id);
						update["connectionid"] = connectionId;
						service.Update(update);
						WriteObject($"... done.");
					}
					catch (Exception ex)
					{
						WriteError(new ErrorRecord(ex, "ERROR SETTING CONNECTION ON THE CONNECTREFERENCE", default(ErrorCategory), null));
					}
				}
			};

			updateConnectionReference("/providers/Microsoft.PowerApps/apis/shared_commondataserviceforapps", ConnectionIdDataverse);
			updateConnectionReference("/providers/Microsoft.PowerApps/apis/shared_commondataservice", ConnectionIdDataverseLegacy);
			
			updateConnectionReference("/providers/Microsoft.PowerApps/apis/shared_onedriveforbusiness", ConnectionIdOneDriveForBusiness);
			updateConnectionReference("/providers/Microsoft.PowerApps/apis/shared_excelonlinebusiness", ConnectionIdExcelOnlineForBusiness);

			updateConnectionReference("/providers/Microsoft.PowerApps/apis/shared_sharepointonline", ConnectionIdSharePoint);
		}
    }
}
