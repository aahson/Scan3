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

$umsln = "$env:TEMP\$($solutionName).zip"
$msln ="$env:TEMP\$($solutionName)_managed.zip"
if(Test-Path $umsln)
{
	Remove-Item -Path $umsln
}
if(Test-Path $msln)	
{
	Remove-Item -Path $msln 
}


$connectionString =  "AuthType=OAuth;Url=https://$($env).crm6.dynamics.com;ClientId=$($clientId);UserName=$($credential.UserName);Password=$($credential.GetNetworkCredential().password);ReplyUrl=app://5d3e90d6-aa8e-48a8-8f2c-58b45cc67315"  

 . .\packages\XrmCIFramework.9.1.0.5\tools\ExportSolution.ps1 `
-CrmConnectionString  $connectionString `
-SolutionName $solutionName `
-ExportSolutionOutputPath $env:TEMP `
-ExportUnmanaged $true `
-ExportManaged $true `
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

. .\packages\XrmCIFramework.9.1.0.5\tools\ExtractSolution.ps1 `
-PackageType Both `
-solutionFile "$env:TEMP\$($solutionName).zip" `
-UnpackedFilesFolder "$PSScriptRoot\..\Solutions\$($solutionName)\" `
-CoreToolsPath $CoreToolsPath