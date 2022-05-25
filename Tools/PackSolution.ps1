$ErrorActionPreference  = "Stop";

$CoreToolsPath = ".\packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools";


$tempFolder = "$PSScriptRoot\temp\"
if((Test-Path $tempFolder) -eq $true)
{
	Remove-Item -Path $tempFolder -Recurse
}
New-Item -Path "$PSScriptRoot" -Name "temp" -ItemType "directory"

packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools\SolutionPackager.exe `
/a:Pack `
/p:Both `
/f:"$PSScriptRoot\..\Solutions\UnifySCAN\" `
/z:"$tempFolder\unmanaged.zip" `
/l:"$tempFolder\" `
/e:Verbose