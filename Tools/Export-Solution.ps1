Write-Host ". .\Install-Tools.ps1" -ForegroundColor Magenta
. .\Install-Tools.ps1

$CmdletsDir = Resolve-Path "packages\DataverseCmdlets.$($version)\tools"
$SettingsFile = Resolve-Path "$PSScriptRoot\settings.xml"

Write-Host ". $CmdletsDir\TestSettingsXml.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
. "$CmdletsDir\TestSettingsXml.ps1" -settingsXmlFile "$SettingsFile"

Write-Host ". $CmdletsDir\ExportDocumentTemplates.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
. "$CmdletsDir\ExportDocumentTemplates.ps1" -settingsXmlFile "$SettingsFile"

Write-Host ". $CmdletsDir\FixConclsnectionReferencesInSolution.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
. "$CmdletsDir\FixConnectionReferencesInSolution.ps1" -settingsXmlFile "$SettingsFile"

Write-Host ". $CmdletsDir\ExtractSolution.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
. "$CmdletsDir\ExtractSolution.ps1" -settingsXmlFile "$SettingsFile"