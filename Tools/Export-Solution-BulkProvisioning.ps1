. .\Install-Tools.ps1
. packages\DataverseCmdlets.$($version)\tools\TestSettingsXml.ps1  -settingsXmlFile "$PSScriptRoot\settings-bulkprovisioning.xml"
# . packages\DataverseCmdlets.$($version)\tools\ExportDocumentTemplates.ps1  -settingsXmlFile "$PSScriptRoot\settings.xml"
# . packages\DataverseCmdlets.$($version)\tools\FixConnectionReferencesInSolution.ps1  -settingsXmlFile "$PSScriptRoot\settings.xml"
. packages\DataverseCmdlets.$($version)\tools\ExtractSolution.ps1  -settingsXmlFile "$PSScriptRoot\settings-bulkprovisioning.xml"