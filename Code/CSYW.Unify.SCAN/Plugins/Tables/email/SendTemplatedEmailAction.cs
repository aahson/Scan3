using Microsoft.Xrm.Sdk;
using System;
using System.ServiceModel;

namespace CSYW.Unify.SCAN.Plugins.Tables.email
{
    /// <summary>
    /// Generic plugin action to send emails using D365 email templates. 
    /// 
    /// IN Parameters:
    ///     TemplateId
    ///         The email template guid, e.g. '77170a20-f7e6-ec11-bb3d-0022481800c1' for 'Send Email - Notify Approver and Referrer of SCAN Rejection'.
    /// 
    ///     Regarding
    ///         The email's regarding object,  e.g. '/incidents(2c5561d2-8cb5-4102-b687-7ecacb6125d7)' of a Case.
    ///         
    ///     Sender
    ///         The email sender, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1)' for a user.
    /// 
    ///     ToRecipient
    ///         The TO email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'
    /// 
    ///     CcRecipient
    ///         The CC email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'
    /// 
    ///     BccRecipient
    ///         The BCC email recipients, e.g. 'systemusers(9b04f9ce-5bc7-ec11-a7b5-0022481800c1), queues(12532441-ddd0-ec11-a7b6-0022481800c1)'
    /// 
    ///     Target      (future functionality)
    ///         The sender and recipients, e.g. '{'email_activity_parties': ...}'.
    ///         If this is set then the Sender and *Recipient arguments are ignored.
    /// 
    ///     MailMerge
    ///         The tokens and their values to substitute in the email template, e.g. 
    ///             {
    ///               "tokens": [
    ///                 {
    ///                   "token": "#TotalCost#",
    ///                   "valStr": "182.50"
    ///                 },
    ///                 {
    ///                   "token": "#SCAN_TEAM_NAME#",
    ///                   "valStr": "Cairns SCAN"
    ///                 },
    ///                 {
    ///                   "token": "#CaseReadRecordUrl#",
    ///                   "type": "RecordUrlCRM",
    ///                   "id": "incidents(12b97007-8c88-4c78-a121-f27b6424264b)",
    ///                   "valStr": "SampleCaseTest1"
    ///                 },
    ///                 {
    ///                   "token": "#CasePortalReadRecordUrl#",
    ///                   "type": "RecordUrlPortal",
    ///                   "id": "incidents(b38d4087-9e8a-4022-92fa-916295fb3c81)",
    ///                   "valStr": "SampleCaseTest2"
    ///                 },
    ///                 {
    ///                   "token": "#CasePortalEditRecordUrl#",
    ///                   "type": "EditRecordUrlPortal",
    ///                   "id": "incidents(a808984f-5841-46b9-b43f-12a18b908792)",
    ///                   "valStr": "SampleCaseTest3"
    ///                 },
    ///                 {
    ///                   "token": "#AgendaItemReadRecordUrl#",
    ///                   "type": "RecordUrlCRM",
    ///                   "id": "hs_agendaitems(58de9e73-510d-ed11-b83c-002248181d77)",
    ///                   "valStr": "SampleAgendaItemTest1"
    ///                 },
    ///                 {
    ///                   "token": "#AgendaItemPortalReadRecordUrl#",
    ///                   "type": "RecordUrlPortal",
    ///                   "id": "hs_agendaitems(92ced117-510d-ed11-b83c-002248181588)",
    ///                   "valStr": "SampleAgendaItemTest2"
    ///                 }
    ///               ]
    ///             }
    ///     UseSharedMailbox
    ///         Indicates if it should look for shared mailboxes on the email recipients. Defaults to false.
    ///         
    /// OUT Parameters:
    ///     EmailId
    ///         The generated email guid.
    ///         
    /// Plugin action (step):
    ///     PluginStepName              PrimaryObjectType       PrimaryObjectTypeName   Message	                ExecutionStage      FilteringAttributes                                 ExecutionOrder      
    ///     ... hs_SendTemplatedEmail                                                   hs_SendTemplatedEmail   Post-operation
    ///     
    /// </summary>
    public class SendTemplatedEmailAction : IPlugin
    {
                            {     ""token"": ""#CaseReadRecordUrl#""
                        , ""type"": ""RecordUrlCRM""
                        , ""id"": ""incidents(12b97007-8c88-4c78-a121-f27b6424264b)""
                        , ""valStr"": """ + case_hrefTextJsonEncoded_RecordUrlCRM + @"""
                    },
                    {     ""token"": ""#CasePortalReadRecordUrl#""
                        , ""type"": ""RecordUrlPortal""
                        , ""id"": ""incidents(b38d4087-9e8a-4022-92fa-916295fb3c81)""
                        , ""valStr"": """ + case_hrefTextJsonEncoded_RecordUrlPortal + @"""
                    },
                    {
    ""token"": ""#CasePortalEditRecordUrl#""
                        , ""type"": ""EditRecordUrlPortal""
                        , ""id"": ""incidents(a808984f - 5841 - 46b9 - b43f - 12a18b908792)""
                        , ""valStr"": """ + case_hrefTextJsonEncoded_EditRecordUrlPortal + @"""
                    },
                    {
    ""token"": ""#AgendaItemReadRecordUrl#""
                        , ""type"": ""RecordUrlCRM""
                        , ""id"": ""hs_agendaitems(58de9e73 - 510d - ed11 - b83c - 002248181d77)""
                        , ""valStr"": """ + agendaItem_hrefTextJsonEncoded_RecordUrlCRM + @"""
                    },
                    {
    ""token"": ""#AgendaItemPortalReadRecordUrl#""
                        , ""type"": ""RecordUrlPortal""
                        , ""id"": ""hs_agendaitems(92ced117 - 510d - ed11 - b83c - 002248181588)""
                        , ""valStr"": """ + agendaItem_hrefTextJsonEncoded_RecordUrlPortal + @"""
                    }

public void Execute(IServiceProvider serviceProvider)
        {
            ITracingService tracingService = (ITracingService)serviceProvider.GetService(typeof(ITracingService));
            IPluginExecutionContext context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));
            IOrganizationServiceFactory factory = (IOrganizationServiceFactory)serviceProvider.GetService(typeof(IOrganizationServiceFactory));
            IOrganizationService service = factory.CreateOrganizationService(context.InitiatingUserId);
            //IOrganizationService adminService = factory.CreateOrganizationService(null);

            try
            {
                // Get input parameters from context.
                var templateId = context.InputParameters.Contains("TemplateId") ? new Guid(Convert.ToString(context.InputParameters["TemplateId"])) : (Guid?)null;
                var regarding = context.InputParameters.Contains("Regarding") ? context.InputParameters["Regarding"] as string : null;
                var sender = context.InputParameters.Contains("Sender") ? context.InputParameters["Sender"] as string : null;
                var toRecipient = context.InputParameters.Contains("ToRecipient") ? context.InputParameters["ToRecipient"] as string : null;
                var ccRecipient = context.InputParameters.Contains("ToRecipient") ? context.InputParameters["CcRecipient"] as string : null;
                var bccRecipient = context.InputParameters.Contains("BccRecipient") ? context.InputParameters["BccRecipient"] as string : null;
                //var target = context.InputParameters.Contains("Target") ? context.InputParameters["Target"] as string : null; // A nice-to-have. Not currently in workflow.            
                var mailMerge = context.InputParameters.Contains("MailMerge") ? context.InputParameters["MailMerge"] as string : null;
                bool useSharedMailbox = context.InputParameters.Contains("UseSharedMailbox") ? Convert.ToBoolean(context.InputParameters["UseSharedMailbox"]) : false;

                // Use the business class to send the email.
                var sendEmailBL = new SendTemplatedEmailBusinessLogic(context, service, tracingService);
                var emailId = sendEmailBL.SendEmail(
                        templateId: (Guid)templateId,
                        regarding: regarding,
                        sender: sender,
                        toRecipient: toRecipient,
                        ccRecipient: ccRecipient,
                        bccRecipient: bccRecipient,
                        //target: target,
                        mailMerge: mailMerge,
                        useSharedMailbox: useSharedMailbox);

                context.OutputParameters["EmailId"] = emailId?.ToString();
            }
            catch (Exception ex)
            {
                tracingService.Trace("Error: " + ex);
                throw new InvalidPluginExecutionException($"Error occurred in plugin {nameof(SendTemplatedEmailAction)}: {ex.Message}", ex);
            }
        }
    }
}
