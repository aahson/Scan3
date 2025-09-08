param(   
	 [Parameter()] # Path to the solution's settings.xml file, e.g. "settings.xml", "settings-core.xml" and "settings-cfr-stage-2.xml". If "all" then applies all settings.xml files.
	 [string]$SettingsXmlFile = $null # Defaults to the settings.xml file for Person Management
)

$ErrorActionPreference  = "Stop";

Write-Host ". .\Install-Tools.ps1" -ForegroundColor DarkGray
. "$PSScriptRoot\Install-Tools.ps1"

$CmdletsDir = Resolve-Path "$PSScriptRoot\packages\DataverseCmdlets.$($version)\tools"
$DefaultSettingsFile = Resolve-Path "$PSScriptRoot\settings-hotfixpatch.xml" # e.g. "C:\Dev\Unify_Common\Tools"

if ([string]::IsNullOrWhiteSpace($SettingsXmlFile)) {  # Run validation for the default solution.
	& "$CmdletsDir\ExportReferenceData.ps1" $DefaultSettingsFile
}
elseif ($SettingsXmlFile.ToLower() -eq "all") {  # Run validation for all solutions.
    foreach ($_ in Get-ChildItem "$PSScriptRoot\settings*.xml") {
        & "$CmdletsDir\ExportReferenceData.ps1"$_
		Write-Host "----------------------------------------------------------------------------------"
	}
} 
else {  # Run validation for a specific solution.
	& "$CmdletsDir\ExportReferenceData.ps1" $SettingsXmlFile
}
