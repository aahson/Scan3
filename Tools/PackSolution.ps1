$ErrorActionPreference  = "Stop";

$CoreToolsPath = ".\packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools";

. .\packages\XrmCIFramework.9.1.0.5\tools\PackSolution.ps1 `
-CoreToolsPath $CoreToolsPath `
-UnpackedFilesFolder "$PSScriptRoot\..\Solutions\UnifySCAN\" `
-IncludeVersionInSolutionFile  $true `
-OutputPath "$PSScriptRoot\obj" `
-LogsDirectory "$PSScriptRoot\obj" `
-PackageType Unmanaged 

. .\packages\XrmCIFramework.9.1.0.5\tools\PackSolution.ps1 `
-CoreToolsPath $CoreToolsPath `
-UnpackedFilesFolder "$PSScriptRoot\..\Solutions\UnifySCAN\" `
-IncludeVersionInSolutionFile  $true `
-OutputPath "$PSScriptRoot\obj" `
-LogsDirectory "$PSScriptRoot\obj" `
-PackageType Managed 