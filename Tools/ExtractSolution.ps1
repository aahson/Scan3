$ErrorActionPreference  = "Stop";

$CoreToolsPath = ".\packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools";

$clientId =     '2ad88395-b77d-4561-9441-d0e40824f9bc'; # Default Client Id which is setup against Dynamics 365 Online instances.
$oAuthUrl =     "https://login.microsoftonline.com/common/oauth2/token";
$env =          "unify-dev08";
$solutionName = "UnifySCAN"

if(-Not $credential )
{
    $credential = Get-Credential -Message "Enter credentials for connecting to $url"
}

$tempFolder = "$PSScriptRoot\temp\"
if((Test-Path $tempFolder) -eq $true)
{
	Remove-Item -Path $tempFolder -Recurse
}
New-Item -Path "$PSScriptRoot" -Name "temp" -ItemType "directory"


Write-Host "Exporting solution $($solutionName) from $env" -ForegroundColor Magenta

$connectionString =  "AuthType=OAuth;Url=https://$($env).crm6.dynamics.com;ClientId=$($clientId);UserName=$($credential.UserName);Password=$($credential.GetNetworkCredential().password);ReplyUrl=app://5d3e90d6-aa8e-48a8-8f2c-58b45cc67315"  

 . .\packages\XrmCIFramework.9.1.0.5\tools\ExportSolution.ps1 `
-CrmConnectionString  $connectionString `
-SolutionName $solutionName `
-ExportSolutionOutputPath $tempFolder `
-ExportUnmanaged $true `
-ExportManaged $false `
-ExportGeneralSettings $true `
-ExportAsync $true `
-ExportAutoNumberingSettings $true `
-ExportIncludeVersionInSolutionName $false `
-ExportCalendarSettings $false `
-ExportCustomizationSettings $true `
-ExportEmailTrackingSettings $false `
-ExportExternalApplications $false `
-ExportIsvConfig $false `
-ExportMarketingSettings $false `
-ExportOutlookSynchronizationSettings $false `
-ExportRelationshipRoles $true `
-ExportSales $false `
-AsyncWaitTimeout 600 `
-Timeout 600 `
-Verbose

Write-Host "Extracting the solution zip from $tempFolder\$($solutionName).zip into $PSScriptRoot\..\Solutions\$($solutionName)\" -ForegroundColor Magenta

packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools\SolutionPackager.exe /a:Extract /p:Unmanaged /z:"$tempFolder\$($solutionName).zip" /f:"$PSScriptRoot\..\Solutions\$($solutionName)\" /ad:Yes /aw:Yes

Write-Host "Making sure solution.xml is updated so that <Managed> element is "2" (for ""both"")" -ForegroundColor Magenta
$solutionXmlName = "$PSScriptRoot\..\Solutions\$($solutionName)\Other\Solution.xml"
(Get-Content $solutionXmlName) -Replace '<Managed>0</Managed>', '<Managed>2</Managed>' | Set-Content $solutionXmlName