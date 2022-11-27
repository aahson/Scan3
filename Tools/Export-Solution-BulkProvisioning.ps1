# . .\Install-Tools.ps1
# . packages\DataverseCmdlets.$($version)\tools\TestSettingsXml.ps1  -settingsXmlFile "$PSScriptRoot\settings-bulkprovisioning.xml"
# # . packages\DataverseCmdlets.$($version)\tools\ExportDocumentTemplates.ps1  -settingsXmlFile "$PSScriptRoot\settings.xml"
# # . packages\DataverseCmdlets.$($version)\tools\FixConnectionReferencesInSolution.ps1  -settingsXmlFile "$PSScriptRoot\settings.xml"
# . packages\DataverseCmdlets.$($version)\tools\ExtractSolution.ps1  -settingsXmlFile "$PSScriptRoot\settings-bulkprovisioning.xml"

Write-Host ". .\Install-Tools.ps1" -ForegroundColor Magenta
. .\Install-Tools.ps1

$CmdletsDir = Resolve-Path "packages\DataverseCmdlets.$($version)\tools"
$SettingsFile = Resolve-Path "$PSScriptRoot\settings-bulkprovisioning.xml"

Write-Host ". $CmdletsDir\TestSettingsXml.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
. "$CmdletsDir\TestSettingsXml.ps1" -settingsXmlFile "$SettingsFile"

# Write-Host ". $CmdletsDir\ExportDocumentTemplates.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
# . "$CmdletsDir\ExportDocumentTemplates.ps1" -settingsXmlFile "$SettingsFile"

# Write-Host ". $CmdletsDir\FixConclsnectionReferencesInSolution.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
# . "$CmdletsDir\FixConnectionReferencesInSolution.ps1" -settingsXmlFile "$SettingsFile"

Write-Host ". $CmdletsDir\ExtractSolution.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
. "$CmdletsDir\ExtractSolution.ps1" -settingsXmlFile "$SettingsFile"