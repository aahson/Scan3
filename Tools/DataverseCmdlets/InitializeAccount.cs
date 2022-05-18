using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using System.Linq;
using System.Management.Automation;

namespace DataverseCmdlets
{
    /// <summary>
    /// Make sure an account exists in the Dataverse environment with the provided details
    /// </summary>
    [Cmdlet(VerbsData.Initialize, "Account")]
    public class InitializeAccount : CmdletWithCrmServiceClientBase
    {
        [Parameter(Mandatory = true)]
        public string AccountName { get; set; }

        [Parameter(Mandatory = true)]
        public AccountTypeEnum AccountType { get; set; }

        [Parameter(Mandatory = true)]
        public string InvolvedPartyId { get; set; }

        protected override void CustomLogic()
        {
            var qA = new QueryExpression("account");
            qA.ColumnSet.AllColumns = true;
            qA.Criteria.AddCondition("accountnumber", ConditionOperator.Equal, InvolvedPartyId);

            var accounts = service.RetrieveMultiple(qA).Entities;

            if (accounts.Any())
            {
                WriteObject($"Account with involved party id {InvolvedPartyId} already exists.");
            }
            else
            {
                var account = new Entity("account");
                account["accountnumber"] = InvolvedPartyId;
                account["name"] = AccountName;
                account["customertypecode"] = new OptionSetValue((int)AccountType);
                service.Create(account);

                WriteObject($"Account with involved party id {InvolvedPartyId} created.");
            }
        }
    }

    public enum AccountTypeEnum
    {
        ApprovedTrainingProvider = 1,
        InterlockServiceProvider = 2
    }
}
