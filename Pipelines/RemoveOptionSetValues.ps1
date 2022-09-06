param (
[Parameter(Mandatory=$true)]
$connectionString, 
[Parameter(Mandatory=$true)]
$optionSetRemovalXml, 
[Parameter(Mandatory=$true)]
$dataverseCmdletsDll)

[xml]$xml = Get-Content $optionSetRemovalXml

Import-Module $dataverseCmdletsDll 

foreach($remove in $xml.optionsetremovals.remove)
{
	Remove-OptionSetValue -ConnectionString $connectionString -EntityName $remove.EntityName -OptionSet $remove.OptionSet -OptionName $remove.OptionName -OptionValue $remove.OptionValue -Verbose
}

exit $LASTEXITCODE
