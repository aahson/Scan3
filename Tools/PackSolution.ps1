$ErrorActionPreference  = "Stop";

$clientId =     '2ad88395-b77d-4561-9441-d0e40824f9bc'; # Default Client Id which is setup against Dynamics 365 Online instances.
$oAuthUrl =     "https://login.microsoftonline.com/common/oauth2/token";
$url =          "https://pdsdev-tmrqld.crm6.dynamics.com";


$CoreToolsPath = ".\packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools";

. .\packages\XrmCIFramework.9.1.0.5\tools\PackSolution.ps1 `
-CoreToolsPath $CoreToolsPath `
-UnpackedFilesFolder "$PSScriptRoot\..\Solutions\UnifySCAN\" `
-IncludeVersionInSolutionFile  $true `
-OutputPath "$PSScriptRoot\obj" `
-LogsDirectory "$PSScriptRoot\obj" `
-PackageType Both 

