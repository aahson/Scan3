<# A bootstap file for deployment sql scripts in a DevOps pipeline using Invoke-Sql4CdsCmd.
    Pulls in:
        DataverseCmdlets.dll
    Set variables:
        $CmdletsDir
        $CmdletsToolsDir
        $CmdletsScriptsDir
		$SettingsFile
    Functions:
		InvokeSql4CdsCmd	- simple wrapper.
        InvokeSqlScript  	- invokes a sql script file.
#>

$ErrorActionPreference  = "Stop";

$WorkingDirectory = Resolve-Path $env:SYSTEM_DEFAULTWORKINGDIRECTORY # Same as DevOps variable $(System.DefaultWorkingDirectory).
$CmdletsDir = Resolve-Path "$WorkingDirectory\DataverseCmdlets"
$CmdletsToolsDir = Resolve-Path "$CmdletsDir\tools"

# Import the SQL 4 CDS cmdlet.
Import-Module "$CmdletsToolsDir\DataverseCmdlets.dll" # -Verbose

# Import ConvertFromSql4Cds script.
# Required for the DeriveOutputFileSuffix function. TODO: turn into a cmdlet.
$ConvertFromSql4CdsFile = Resolve-Path "$CmdletsToolsDir\ConvertFromSql4Cds.ps1"
. "$ConvertFromSql4CdsFile" # Import.

# Import ReplaceTokens script.
#$ReplaceTokensFile = Resolve-Path "$CmdletsToolsDir\ReplaceTokens.ps1"
#. "$ReplaceTokensFile" # Import.

# A simple wrapper for the Invoke-Sql4CdsCmd cmdlet.
# It logs the parameters then invokes the cmdlet.
function InvokeSql4CdsCmd {
    [cmdletbinding()]
    Param(
        $CommandText, 							# <string> 
        $ConnectionString, 						# <string> 
        $CommandTimeout, 						# <int>
        $CommandType, 							# {Text | TableDirect | StoredProcedure}
        $Parameters, 							# <hashtable>
        $ExecuteType, 							# {reader | scalar | non_query}
        $BypassCustomPlugins, 					# 
        $BatchSize, 							# <int>
        $MaxDegreeOfParallelism, 				# <int>
        $UseBulkDelete, 					 	# <bool>
        $BlockUpdateWithoutWhere, 				# 
        $BlockDeleteWithoutWhere, 				# 
        $UseLocalTimeZone,	 					# 
        $ReturnEntityReferenceAsGuid, 			# 
        $OutputAs, 								# {datatable | json | xml | xmlwithschema | text | raw}
        $OutputAsCombinedResultSet, 			#   
        $LogWhoAmI     
    )
    # Get-Help -Name Invoke-Sql4CdsCmd #-Full
	Write-Debug "Starting $($myinvocation.MyCommand)"

	Write-Debug "Using these PSBoundParameters"
	$PSBoundParameters | Out-String | Where-Object { $_ -match '\S' } | Write-Debug

	return Invoke-Sql4CdsCmd @PSBoundParameters
}

# Invokes the specified sql file and formats the sql output. 
# If $OutputTarget is "file" then
#	It sends the formatted output to a file and returns the file name.
#	The $OutputDir or $OutputFile parameter must be set.
#		If $OutputFile is set then $OutputDir is ignored. 
#		If $OutputFile is not set then $OutputFile is derived from $OutputDir, $OutputAs and $OutputType.
function InvokeSqlScript {
    [cmdletbinding()]
    Param(
		[string]$ConnectionString,
        [string]$SqlFileName, 							# <string> 
        [hashtable]$Parameters, 						# <hashtable>		
        [string]$ExecuteType,                           # e.g. "reader", "scalar" or "non_query"
        [string]$OutputAs,                              # e.g. "datatable", "json", "xml", "xmlwithschema", "text" or "raw"
        [bool]$OutputAsCombinedResultSet = $false,
        [bool]$BlockUpdateWithoutWhere = $true,
        [bool]$BlockDeleteWithoutWhere = $true,       
        [bool]$LogWhoAmI = $false,
        [string]$OutputType,                       		# e.g. "raw" or "html"  
        [string]$OutputTarget,                     		# e.g. "console", "file" or "stream"
		[string]$OutputDir,								# e.g. $(System.DefaultWorkingDirectory)/DeploymentOutput     OR
		[string]$OutputFile,						 	# e.g. $(System.DefaultWorkingDirectory)/DeploymentOutput/UpdatePluginStatus.json
#       [int]$ConnectionTimeout = 120,					# 2mins. Default is 15 seconds.        
        [int]$CommandTimeout = 600,					    # 10mins. Default was 30 seconds. 0 is indefinate.
		[Double]$SleepInSecs = 0,						# default is not to sleep.
		[bool]$Sql4CdsVerbose = $true
        )
    # Get-Help -Name Invoke-Sql4CdsCmd #-Full
    Write-Debug "Starting $($myinvocation.MyCommand)"
    
	#Write-Debug "Using these PSBoundParameters"
	#$PSBoundParameters | Out-String | Write-Debug

    $SqlFile = Resolve-Path "$SqlFileName"
    #$CommandText = Get-Content -Delimiter "`n" "$SqlFile"   # -Raw can be used instead of -Delimiter but -Delimiter allows content manipulation, e.g. skip Header/1st row or skip blank lines etc.
    $CommandText = Get-Content  "$SqlFile" -Raw   # -Raw can be used instead of -Delimiter but -Delimiter allows content manipulation, e.g. skip Header/1st row or skip blank lines etc.

	# Get the output file name, if target is a file.
	if ($OutputTarget -eq "file") {
		if ([string]::IsNullOrWhiteSpace($OutputFile)) { # $OutputFile is not set so derive it. 
			$SqlOutputDir = Resolve-Path "$OutputDir" # Also tests the output directory exist.
			$FinalOutputFile = DeriveOutputFileSuffix -OutputAs "$OutputAs" -OutputType "$OutputType" -OutputTarget "$OutputTarget" `
				 -OutputBaseFile "$SqlOutputDir\$([IO.Path]::GetFileNameWithoutExtension($SqlFile))"
		} else {
			$FinalOutputFile = $OutputFile
		}
	}
	
    $InvokeSql4CdsCmd_Params = @{
        "ConnectionString"              = "$ConnectionString"
        "CommandText"                   = "$CommandText"
        "Parameters"                    = $Parameters 
        "ExecuteType"                   = "$ExecuteType"
        "OutputAs"                      = "$OutputAs"
        "OutputAsCombinedResultSet"     = $OutputAsCombinedResultSet
        "BlockUpdateWithoutWhere"       = $BlockUpdateWithoutWhere
        "BlockDeleteWithoutWhere"       = $BlockDeleteWithoutWhere
	#	"ConnectionTimeout"				= $ConnectionTimeout
        "CommandTimeout"				= $CommandTimeout
        "LogWhoAmI"                     = $LogWhoAmI
        "Verbose"                       = $Sql4CdsVerbose
    }
    Write-Debug "Running sql query in $SqlFile$(if ($null -ne $FinalOutputFile) { " and sending to $FinalOutputFile" })"

    # Invoke the sql query.
    $ResultSets = InvokeSql4CdsCmd @InvokeSql4CdsCmd_Params # Invoke-Sql4CdsCmd @InvokeSql4CdsCmd_Params

    # Process the query's results
    ConvertFrom-Sql4Cds -ResultSets $ResultSets -OutputType $OutputType -OutputTarget $OutputTarget -OutputFile $FinalOutputFile

	# Sleep.
	# This is useful to prevent multiple sql script files being run to quickly. If D365 hits a certain rate limit
	# then it starts to fail new connections. 
    if ($null -ne $SleepInSecs -and $SleepInSecs -gt 0) {
        Write-Debug "Sleeping for $SleepInSecs seconds"
        Start-Sleep -Seconds $SleepInSecs
    }  
	
	return $FinalOutputFile
}

# A helper function to add sql parameters to a collection by parsing an xml.
function AddSqlParametersFromXml {
    param (
		[xml]$Xml, # The xml to search.
		$Parameters, # IN/OUT. The sql parameter collection to add to.
        [string]$ParameterNamePrefix, # e.g. "@PLUGINSTEP_TO_DISABLE_BY_NAME_" 
		[string]$xPath, # e.g. "//pluginsToDisable/pluginSteps/name"
		[int]$MaxParameters # e.g. 10
    )
	
	for($i = 1; $i -le $MaxParameters; $i++) { # Initialise the X number of sql parameters with nulls.
		$ParameterName = $ParameterNamePrefix  + $i.toString().PadLeft(2,'0')  # e.g. "@PLUGINSTEP_TO_DISABLE_BY_NAME_03" 
		$Parameters[$ParameterName] = $Null
	}
	
	$i = 0
	$xmlNodes = $Xml.SelectNodes($xPath)
	$xmlNodes.ChildNodes | ForEach-Object {
		if ($i -gt $MaxParameters) {
			Write-Warning "Exceeded limit of $MaxParameters $ParameterNamePrefix sql parameters"
			break;
		}
		
		$ParameterName = $ParameterNamePrefix + (++$i).toString().PadLeft(2,'0')
		$Parameters[$ParameterName] = $_.InnerText
	}
}

function ConvertXmlToStringList {
    param (
		[xml]$Xml, # The xml content to search
		[string]$xPath # e.g. "//pluginsToDisable/pluginSteps/name"
    )
	$nodeList = New-Object Collections.Generic.List[string]
	$xmlNodes = $Xml.SelectNodes($xPath)
	$xmlNodes.ChildNodes | ForEach-Object {		
		$nodeList.Add($_.InnerText);
	}
    return $nodeList;
}

# A helper function to extract the sql parameters from xml and store into a hashtable.
# The hashtable key is the specified parameter name. 
# The hashtable value is the extracted sql parameters as an array list.
function GetSqlParametersFromXml {
    param (
		[xml]$Xml, # The xml content to search.	
		$Parameters, # IN/OUT. 
        [string]$ParameterName, # The key in the hashtable, e.g. "@PLUGINSTEP_TO_DISABLE_BY_NAME" 
		[string]$xPath # The xpath to match, e.g. "//pluginsToDisable/pluginSteps/name"
    )
	if ($null -eq $Parameters[$ParameterName]) {
		$Parameters[$ParameterName] =  [System.Collections.Generic.List[string]]::new();
	}

	$xmlNodes = $Xml.SelectNodes($xPath)
	foreach ($curNode in $xmlNodes.ChildNodes)
	{
		$curValue = $curNode.InnerText
		if (![string]::IsNullOrWhitespace($curValue)) {
			$Parameters[$ParameterName].Add($curValue);
		}
	}
}

# Generates sql statements. Intended to be embedded in sql template files.
function GenerateSQL {
    param (
        [string]$SqlSubst, # e.g. '(#PLUGINSTEP_TO_DISABLE_BY_NAME# is not null and stp.Name like #PLUGINSTEP_TO_DISABLE_BY_NAME#)'
		[string]$SqlDefault, # e.g. 'null'
		[string]$SqlConcat, # e.g. ' or '
		[string]$SqlType='string' # e.g. string, int & guid. Only the string and guid types have special conversions. The rest use default conversion.
    )
	Write-Debug "SqlSubst = $SqlSubst"
	Write-Debug "SqlDefault = $SqlDefault"
	Write-Debug "SqlConcat = $SqlConcat"

    # If they are no sql parameters then return the default string.
    if ($null -eq $SqlParameters -or $SqlParameters.Keys.Count -eq 0) {
        return $SqlDefault;
    }

	$i = 0
	$NewSql = ''
	foreach ($SqlParamKey in $SqlParameters.Keys) {
		if ($false -eq $SqlSubst.Contains($SqlParamKey)) { continue };

		$SqlParamValues =  $SqlParameters[$SqlParamKey]; # An array list.
		if ($SqlParamValues.Count -gt 0) {
			foreach ($SqlParam in $SqlParamValues) {
				$ParamVal = $SqlParam;
				if ($null -eq $ParamVal) {
                    if ('guid' -eq $SqlType.ToLower()) {
                        $ParamVal = "convert(uniqueidentifier, null)"; 
                    } else {
                        $ParamVal = "null";
                    }               
                } elseif ( ('string' -eq $SqlType.ToLower()) -or ('guid' -eq $SqlType.ToLower()) ) {
                    $ParamVal = "'" + $ParamVal + "'";
                } elseif ('' -eq $ParamVal) { # Only a string type can have a blank string value. 
                    $ParamVal = "null";
                } 

				$NewSql += $SqlSubst.Replace($SqlParamKey, $ParamVal)

				$i++;
				if ($i -lt $SqlParamValues.Count) {
					$NewSql += $SqlConcat
				} 
			}
			break;
		} else {
			$NewSql = $SqlDefault;
			break;
		}
	}

    # If there were no substitions then use the default.
    if ($i -eq 0 -and $NewSql -eq '') {
        $NewSql = $SqlDefault;
    }

	return $NewSql
}

# Generates sql from a template sql using substitutions.
function GenerateSQLFromTemplate {
    param (
        [string]$SqlTemplate
    )
    # Convert the <% ... %> delimiters to powershell delimiters, i.e. $( ... )
    $SqlTemplateConverted = $SqlTemplate.Replace('<%', '$(').Replace('%>', ')'); 
    
    # Substitute the values into the sql. 
    return $ExecutionContext.InvokeCommand.ExpandString($SqlTemplateConverted);
}