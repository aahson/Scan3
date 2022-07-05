$ErrorActionPreference  = "Stop";

$CoreToolsPath = ".\packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools";


$tempFolder = "$PSScriptRoot\temp\"
if((Test-Path $tempFolder) -eq $true)
{
	Remove-Item -Path $tempFolder -Recurse
}
New-Item -Path "$PSScriptRoot" -Name "temp" -ItemType "directory"

packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools\SolutionPackager.exe `
/action:Pack `
/packagetype:Both `
/folder:"$PSScriptRoot\..\Solutions\UnifySCAN\" `
/zipfile:"$tempFolder\unmanaged.zip" `
/map:"$PSScriptRoot\..\Solutions\mapping.xml"  `
/log:"$tempFolder\" `
/errorlevel:Verbose 