param(   
	[Parameter()] # Path to the solution's settings.xml file, e.g. "settings.xml", "settings-core.xml" and "settings-cfr-stage-2.xml". If "all" then applies all settings.xml files.
	[string]$SettingsXmlFile = $null # Defaults to the settings.xml file for Person Management
)

$ErrorActionPreference  = "Stop";

<#
    Extracts a specific solution given it's path to locate it's given settings file.
#>
function RunExportSolution {
    param(
        [Parameter(Mandatory)][String] $SettingsXmlFilePath # The relative path to extract the specific solution.
    ) 
    $ErrorActionPreference  = "Stop";

    $SettingsFile = Resolve-Path -Path "$SettingsXmlFilePath"

    Write-Host "Exporting solution referenced by $SettingsFile" -ForegroundColor Magenta

    # Check the folders etc in the settings.xml file exist.
    Write-Host ". $CmdletsDir\TestSettingsXml.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor DarkGray
    & "$CmdletsDir\TestSettingsXml.ps1" -settingsXmlFile "$SettingsFile"
	if ($LASTEXITCODE -ne 0) { exit 51 };

    # Export the reference data from the env to the Data/XXXX/ReferenceData/ folder.
    Write-Host ". $CmdletsDir\ExportReferenceData.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor DarkGray
    & "$CmdletsDir\ExportReferenceData.ps1" -settingsXmlFile "$SettingsFile"
    if ($LASTEXITCODE -ne 0) { exit 52 }; 

    # Export the document templates from the env to the Data/XXXX/Document Templates/ folder.
    Write-Host ". $CmdletsDir\ExportDocumentTemplates.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor DarkGray
    & "$CmdletsDir\ExportDocumentTemplates.ps1" -settingsXmlFile "$SettingsFile"
    if ($LASTEXITCODE -ne 0) { exit 53 };

    # Fix the connection references in the env, in particular the cloud flow ones. 
    Write-Host ". $CmdletsDir\FixConnectionReferencesInSolution.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor DarkGray
    & "$CmdletsDir\FixConnectionReferencesInSolution.ps1" -settingsXmlFile "$SettingsFile"
    if ($LASTEXITCODE -ne 0) { exit 54 };

    # Extract the solution from the env to a temp folder then unpack to the solution folder. 
    # Enabling feature to back up and restore the Mapping\mapping.xml file because the unpack step will delete it.
    Write-Host ". $CmdletsDir\ExtractSolution.ps1 -settingsXmlFile `"$SettingsFile`" -RetainMappingXmlFile" -ForegroundColor DarkGray
    & "$CmdletsDir\ExtractSolution.ps1" -settingsXmlFile "$SettingsFile" -RetainMappingXmlFile
    if ($LASTEXITCODE -ne 0) { exit 55 };
}

$ToolsDir = Resolve-Path "$PSScriptRoot"
$DefaultSettingsFile = Resolve-Path "$ToolsDir\settings-hotfixpatch.xml"

Write-Host ". .\Install-Tools.ps1" -ForegroundColor DarkGray
. "$ToolsDir\Install-Tools.ps1"

$CmdletsDir = Resolve-Path "$PSScriptRoot\packages\DataverseCmdlets.$($version)\tools"

if ([string]::IsNullOrWhiteSpace($SettingsXmlFile)) {  # Export the default solution.
	RunExportSolution $DefaultSettingsFile
}
elseif ($SettingsXmlFile.ToLower() -eq "all") {  # Export all solutions.
    foreach ($_ in Get-ChildItem "$PSScriptRoot\settings*.xml") {
        RunExportSolution $_
		Write-Host "----------------------------------------------------------------------------------"
	}
} 
else {  # Export a specific solution.
	RunExportSolution $SettingsXmlFile
}