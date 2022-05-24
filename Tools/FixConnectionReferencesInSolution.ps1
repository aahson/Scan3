$ErrorActionPreference  = "Stop";

$clientId =     '2ad88395-b77d-4561-9441-d0e40824f9bc'; # Default Client Id which is setup against Dynamics 365 Online instances.
$oAuthUrl =     "https://login.microsoftonline.com/common/oauth2/token";
$env =          "unify-dev08";

if(-Not $credential )
{
    $credential = Get-Credential -Message "Enter credentials for connecting to $url"
}

$connectionString =  "AuthType=OAuth;Url=https://$($env).crm6.dynamics.com;ClientId=$($clientId);UserName=$($credential.UserName);Password=$($credential.GetNetworkCredential().password);ReplyUrl=app://5d3e90d6-aa8e-48a8-8f2c-58b45cc67315"  

$cmdlets = ".\DataverseCmdlets\bin\Debug\DataverseCmdlets.dll"

if((Test-Path -Path $cmdlets) -eq $false)
{
	"$($cmdlets) does not exist. make sure it has been built";
	exit 
}


Import-Module $cmdlets  -Verbose

$connectionReferencesToUse = @(
	@{ForConnectionType='shared_commondataserviceforapps';ConnectionReferenceName='hs_sharedcommondataserviceforapps_53ef3'}
	@{ForConnectionType='shared_commondataservice';ConnectionReferenceName='hs_sharedcommondataservice_5a5a0'}
	@{ForConnectionType='shared_sharepointonline';ConnectionReferenceName='hs_sharedsharepointonline_ff935'}
	@{ForConnectionType='shared_onedriveforbusiness';ConnectionReferenceName='hs_onedriveforbusinesscr'}
);

Update-SolutionConnectionReferenceUsage  -ConnectionString $connectionString -SolutionName UnifySCAN -ConnectionReferencesToUse $connectionReferencesToUse  -Verbose


#Enable-CloudFlowsInSolution  -ConnectionString $connectionString -SolutionName UnifySCAN