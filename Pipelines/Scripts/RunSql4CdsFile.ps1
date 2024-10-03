# A generic powershell script to run a sql script on a D365 instance.
# The sql script format is SQL 4 CDS. The results are displayed to the console in text format.
# The command time is set to 5 minutes. 
# For example, ". RunSql4CdsFile.ps1 -SqlFile:DataPatch\FixPersonBirthDates.sql"
param(
    [Parameter(Mandatory)]
    [string]$SqlFile, # The sql file to run. The path is relative to directory of this powershell script.
	[Parameter()]	
	[string]$CommandTimeOut = 300, # Default command time is 5 minutes. 
    [Parameter()]	
	[string]$ConnectionString # Defaults to the DATAVERSECONNECTIONSTRING environment variable if not set.
)

$ErrorActionPreference  = "Stop"
#$DebugPreference = "Continue" # Turn on powershell debug output. Default is off, i.e. SilentlyContinue.

$private:SqlFile = (Resolve-Path "$PSScriptRoot\$SqlFile").Path
$private:WorkingDir = (Resolve-Path "$Env:SYSTEM_DEFAULTWORKINGDIRECTORY").Path # Inline would access as $(System.DefaultWorkingDirectory).
$private:DataverseCmdletsToolsFolder = (Resolve-Path "$private:WorkingDir/DataverseCmdlets/tools").Path
$private:Sql4CdsConsoleAppDir = (Resolve-Path "$private:DataverseCmdletsToolsFolder/Sql4Cds").Path
$private:Sql4CdsConsoleApp = (Resolve-Path "$private:Sql4CdsConsoleAppDir/Sql4CdsConsoleApp.exe").Path
$private:ConnectionString = "$Env:DATAVERSECONNECTIONSTRING" # Is a secret variable so it needs to be explicitly added to the task's env variables. Inline would access as $(DataverseConnectionString).
if ([string]::IsNullOrWhiteSpace($ConnectionString) -eq $false) { $private:ConnectionString = "$ConnectionString" }

# Run the sql script file using the SQL 4 CDS console app.
Write-Host ". $private:Sql4CdsConsoleApp query --input-file $private:SqlFile --output-as text --command-timeout $CommandTimeOut --connection-string ***" -ForegroundColor DarkGray
. "$private:Sql4CdsConsoleApp" query --input-file "$private:SqlFile" --output-as text --command-timeout $CommandTimeOut --connection-string "$private:ConnectionString"