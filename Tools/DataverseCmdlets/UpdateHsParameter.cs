using Microsoft.Xrm.Sdk.Query;
using System.Linq;
using System.Management.Automation;

namespace DataverseCmdlets
{
    /// <summary>
    /// Used to update hs_parameter values by key
    /// </summary>
    [Cmdlet(VerbsData.Update, "HsParameter")]
    public class UpdateHsParameter : CmdletWithCrmServiceClientBase
    {
        [Parameter(Mandatory = true)]
        public string hs_key { get; set; }
        [Parameter(Mandatory = true)]
        public string hs_value { get; set; }

        protected override void CustomLogic()
        {
            if(string.IsNullOrWhiteSpace(hs_key))
            {
                WriteObject($"hs_key cannot be null/empty");
                return;
            }

            if (string.IsNullOrWhiteSpace(hs_value))
            {
                WriteObject($"hs_value cannot be null/empty");
                return;
            }

            var q = new QueryExpression("hs_parameter");
            q.Criteria.AddCondition("hs_key", ConditionOperator.Equal, hs_key);

            var parameter = service.RetrieveMultiple(q).Entities.ToList().FirstOrDefault(); ;

            if (parameter != null)
            {
                WriteObject($"Updating value of hs_parameter {hs_key} to {hs_value}");
                parameter["hs_value"] = hs_value;
                service.Update(parameter);
            }
            else
            {
                WriteObject($"hs_parameter with key {hs_key} not found");
            }
        }
    }
}
