param ($solutionName, $ArtifactStagingDirectory, $DefaultWorkingDirectory)

$solutionName
$ArtifactStagingDirectory
$DefaultWorkingDirectory



$ErrorActionPreference  = "Stop";

.\packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools\SolutionPackager.exe `
/action:Pack `
/packagetype:Both `
/folder:"$PSScriptRoot\..\Solutions\$solutionName\" `
/zipfile:"$ArtifactStagingDirectory/$solutionName.zip" `
/map:"$PSScriptRoot\..\Solutions\mapping.xml"  `
/log:"$ArtifactStagingDirectory" `
/errorlevel:Verbose 