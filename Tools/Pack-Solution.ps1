. .\Install-Tools.ps1
. packages\DataverseCmdlets.$($version)\tools\TestSettingsXml.ps1  -settingsXmlFile "$PSScriptRoot\settings.xml"
. packages\DataverseCmdlets.$($version)\tools\PackSolution.ps1  -settingsXmlFile "$PSScriptRoot\settings.xml"