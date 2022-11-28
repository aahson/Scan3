$version = "0.0.1.13";
$sourceNugetExe = "https://dist.nuget.org/win-x86-commandline/latest/nuget.exe"
$targetNugetExe = ".\nuget.exe"

if((Test-Path -Path $targetNugetExe) -eq $false)
{
	Write-Host "Invoke-WebRequest $sourceNugetExe -OutFile $targetNugetExe"
    Invoke-WebRequest $sourceNugetExe -OutFile $targetNugetExe
}

Set-Alias nuget $targetNugetExe -Scope Global

Write-Host "./nuget install DataverseCmdlets -Version $version -Source https://pkgs.dev.azure.com/csyw/Unify/_packaging/unify-common-packages/nuget/v3/index.json -OutputDirectory ./packages"
./nuget install DataverseCmdlets -Version $version -Source https://pkgs.dev.azure.com/csyw/Unify/_packaging/unify-common-packages/nuget/v3/index.json -OutputDirectory ./packages