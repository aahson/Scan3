$ErrorActionPreference  = "Stop"
#$DebugPreference = "Continue" # Turn on powershell debug output. Default is off, i.e. SilentlyContinue.

$private:WorkingDir = (Resolve-Path "$Env:SYSTEM_DEFAULTWORKINGDIRECTORY").Path # Inline would access as $(System.DefaultWorkingDirectory).
$private:DataverseCmdletsToolsFolder = (Resolve-Path "$private:WorkingDir/DataverseCmdlets/tools").Path
$private:Sql4CdsConsoleAppDir = (Resolve-Path "$private:DataverseCmdletsToolsFolder/Sql4Cds").Path
$private:Sql4CdsConsoleApp = (Resolve-Path "$private:Sql4CdsConsoleAppDir/Sql4CdsConsoleApp.exe").Path
$private:ConnectionString = "$Env:DATAVERSECONNECTIONSTRING" # Is a secret variable so it needs to be explicitly added to the task's env variables. Inline would access as $(DataverseConnectionString).

$private:DeploymentScriptsDir = (Resolve-Path "$Env:DEPLOYMENTSCRIPTSDIR").Path # Same as $private:WorkingDir/Build-S2-UnifyPersonManagement/artifacts/DeploymentScripts
$private:SolutionSettingsFile = (Resolve-Path "$private:DeploymentScriptsDir/settings.xml").Path
$private:SqlTemplateFile = (Resolve-Path "$private:DeploymentScriptsDir/UpdatePluginStatus.sql.template").Path

# Create the output directory, if it does not exist.
$private:DeploymentScriptsOutputDir = "$private:WorkingDir/DeploymentOutput"
if (-Not (Test-Path -path "$private:DeploymentScriptsOutputDir")) {
	Write-Host "Creating output directory $private:DeploymentScriptsOutputDir"
	new-item -Force -path "$private:DeploymentScriptsOutputDir" -itemtype directory | Out-Null
}
Write-Host "DeploymentScriptsOutputDir = $private:DeploymentScriptsOutputDir"

$private:SqlOutputDir = (Resolve-Path "$private:DeploymentScriptsOutputDir").Path
$private:SqlScriptFile = "$private:SqlOutputDir/UpdatePluginStatus.sql"
$private:SqlOutputFile = "$private:SqlOutputDir/UpdatePluginStatus.txt"

# Import the SQL 4 CDS helper functions, e.g. GetSqlParametersFromXml.
. "$private:DeploymentScriptsDir/Sql4Cds.ps1" 

# Read the solution's settings.xml file.
Write-Host "Reading $private:SolutionSettingsFile"
[xml]$private:SolutionSettings = New-Object xml # Using New-Object instead of Get-Content because it has better support for different file encodings.
$private:SolutionSettings.Load($private:SolutionSettingsFile) # Read the xml file with the settings.
#Write-Host "XmlSettingsForTest:($private:SolutionSettings.Save([Console]::Out))" # Logging.

Write-Host "Getting the sql parameters from the file"
$SqlParameters = [ordered] @{ } # SQL parameters as an ordered hashtable. NOTE: This cannot be a private variable. It's being referenced by the GenerateSQL helper method.
GetSqlParametersFromXml $private:SolutionSettings ($SqlParameters ) '#PLUGIN_ASSEMBLY#' '//statusUpdate/pluginAssemblies'
GetSqlParametersFromXml $private:SolutionSettings ($SqlParameters ) '#PLUGINSTEP_TO_DISABLE_BY_NAME#' '//pluginsToDisable/pluginSteps/name'
GetSqlParametersFromXml $private:SolutionSettings ($SqlParameters ) '#PLUGINSTEP_TO_DISABLE_BY_GUID#' '//pluginsToDisable/pluginSteps/guid'
GetSqlParametersFromXml $private:SolutionSettings ($SqlParameters ) '#PLUGINSTEP_TO_DISABLE_BY_EVENT_HANDLER#' '//pluginsToDisable/plugins/name'
GetSqlParametersFromXml $private:SolutionSettings ($SqlParameters ) '#PLUGINSTEP_TO_ENABLE_BY_GUID#' '//pluginsToEnable/pluginSteps/guid'

Write-Host "Generating the sql file $private:SqlScriptFile from the template sql file $private:SqlTemplateFile using the sql parameters"
$private:SqlTemplate = Get-Content -Encoding UTF8 -Raw -Path "$private:SqlTemplateFile" # Read the sql template file. Get as a raw string not as an array of lines.
$private:SqlScript = (GenerateSQLFromTemplate $private:SqlTemplate) # Generate the sql from a template.
[io.file]::WriteAllText("$private:SqlScriptFile", "$private:SqlScript")  # Write to a file. Using .Net not Set-Content because it likes to play with its data. 

Write-Host "Copying the sql file $(Split-Path "$private:SqlScriptFile" -leaf) to the pipeline's log directory"
Write-Host "##vso[task.uploadfile]$private:SqlScriptFile"

# Run the sql query using the console app and out the result in text format.
# The sql query and output is also stored in the pipeline log directory.
Set-Location "$private:Sql4CdsConsoleAppDir" # Set the working folder to the directory with the console app.
try {
	Write-Host ". $private:Sql4CdsConsoleApp query --input-file $private:SqlScriptFile --output-file $private:SqlOutputFile --output-as text --command-timeout 300 --connection-string ***" -ForegroundColor DarkGray
	. "$private:Sql4CdsConsoleApp" query --input-file "$private:SqlScriptFile" --output-file "$private:SqlOutputFile" --output-as text --command-timeout 300 --connection-string "$private:ConnectionString"
} finally {
	# Display the results to the console.
	if (Test-Path -Path "$private:SqlOutputFile" -PathType Leaf) {
		$private:SqlResults = Get-Content -Encoding UTF8 -Raw -Path "$private:SqlOutputFile" # Read the sql results file. Get as a raw string not as an array of lines.
		Write-Host "$private:SqlResults"
	} else {
		Write-Warning "Cannot find $private:SqlOutputFile" 
	}
}

# Save the results to the devops pipeline log directory.
Write-Host "Copying the output file $(Split-Path "$private:SqlOutputFile" -leaf) to the pipeline's log directory"
Write-host "##vso[task.uploadfile]$private:SqlOutputFile"