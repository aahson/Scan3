param ($solutionName, $ArtifactStagingDirectory, $DefaultWorkingDirectory, $coreToolsPath)

$solutionPackagerExe = "$coreToolsPath\SolutionPackager.exe"

$folder = "$DefaultWorkingDirectory\Solutions\$solutionName\"
$mapFile = "$DefaultWorkingDirectory\Solutions\mapping.xml"
$zipFile = "$ArtifactStagingDirectory/$solutionName.zip"
$logDir = "$ArtifactStagingDirectory";

& $solutionPackagerExe `
/action:Pack `
/packagetype:Both `
/folder: $folder `
/map: $mapFile `
/zipfile: $zipFile `
/log: $logDir `
/errorlevel:Verbose