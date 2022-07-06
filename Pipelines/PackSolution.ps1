$ErrorActionPreference  = "Stop";

packages\Microsoft.CrmSdk.CoreTools.9.1.0.111\content\bin\coretools\SolutionPackager.exe `
/action:Pack `
/packagetype:Both `
/folder:"$PSScriptRoot\..\Solutions\UnifySCAN\" `
/zipfile:"$(Build.ArtifactStagingDirectory)/$(solutionName).zip" `
/map:"$PSScriptRoot\..\Solutions\mapping.xml"  `
/log:"$tempFolder\" `
/errorlevel:Verbose 