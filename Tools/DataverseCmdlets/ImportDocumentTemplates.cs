using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Messages;
using System;
using System.Management.Automation;
using System.Runtime.Serialization;
using System.Xml;

namespace DataverseCmdlets
{
    [Cmdlet(VerbsData.Import, "DocumentTemplates")]
    public class ImportDocumentTemplates : CmdletWithCrmServiceClientBase
    {
        [Parameter(Mandatory = true)]
        public string Folder { get; set; }
        protected override void CustomLogic()
        {
            var settings = new XmlWriterSettings()
            {
                Indent = true,
                IndentChars = "\t"
            };

            DataContractSerializer dc = new DataContractSerializer(typeof(Entity));

			var di = new System.IO.DirectoryInfo(Folder);
			var xmlFiles = di.GetFiles("*.xml");

			foreach (var xmlFile in xmlFiles)
			{
				using (var stream = xmlFile.OpenRead())
				{
					var entityToUpload = (Entity)dc.ReadObject(stream);

					var file = xmlFile.FullName.Replace("xml", "docx");

					var bytes = System.IO.File.ReadAllBytes(file);
					var documentbody = Convert.ToBase64String(bytes);
					entityToUpload["content"] = documentbody;

					try
					{
						var upsert = new UpsertRequest
						{
							Target = entityToUpload
						};

						WriteObject($"Upserting {entityToUpload.Id} {entityToUpload["name"]}");
						Console.WriteLine();
						service.Execute(upsert);
					}
					catch (Exception ex)
					{
						WriteError(new ErrorRecord(ex, "TRYING TO IMPORT DOCUMENT TEMPLATE", default(ErrorCategory), entityToUpload));
					}
				}
			}
		}
    }
}
