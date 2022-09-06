param (
[Parameter(Mandatory=$true)]
$connectionString, 
[Parameter(Mandatory=$true)]
$folder, 
[Parameter(Mandatory=$true)]
$dataverseCmdletsDll)

Import-Module $dataverseCmdletsDll 

Import-DocumentTemplates -ConnectionString $connectionString -Folder $folder -Verbose

exit $LASTEXITCODE