#$version ="0.0.1.27"; # If commented out then will get the latest version.
$artefactsSourceUrl = "https://pkgs.dev.azure.com/csyw/Unify/_packaging/unify-common-packages/nuget/v3/index.json"
$sourceNugetExe = "https://dist.nuget.org/win-x86-commandline/latest/nuget.exe"
$private:targetPackagesDirPath = "$PSScriptRoot/packages"
$private:tempDirPath = "$PSScriptRoot/temp"
$targetNugetExe = (Resolve-Path "$PSScriptRoot\nuget.exe").Path

Write-Host "Installing Tools packages" -ForegroundColor Magenta

# Create the packages directory, if it does not exist.
if (-Not (Test-Path "$private:targetPackagesDirPath")) { #  The packages directory does not exist.
	Write-Host "Creating directory $private:targetPackagesDirPath"
	$null = New-Item -Path "$private:targetPackagesDirPath" -Type Directory -ErrorAction SilentlyContinue # Create the directory.
}
$targetPackagesDir = (Resolve-Path "$PSScriptRoot/packages").Path

# Create the temp directory, if it does not exist.
if (-Not (Test-Path "$private:tempDirPath")) { #  The temp directory does not exist.
	Write-Host "Creating directory $private:tempDirPath"
	$null = New-Item -Path "$private:tempDirPath" -Type Directory -ErrorAction SilentlyContinue # Create the directory.
}

# Download the nuget.exe if it's not already installed.
if((Test-Path -Path "$targetNugetExe") -eq $false)
{
	Write-Host "Installing nuget"
	Write-Host "Invoke-WebRequest $sourceNugetExe -OutFile $targetNugetExe"  -ForegroundColor DarkGray
    Invoke-WebRequest "$sourceNugetExe" -OutFile "$targetNugetExe"
}

Set-Alias nuget ( ". " + $targetNugetExe) -Scope Global

if ($version) { #Install a specific version. 
	Write-Host "Installing DataverseCmdlets v$version"
	Write-Host ". $targetNugetExe install DataverseCmdlets -Version $version -Source $artefactsSourceUrl -OutputDirectory $targetPackagesDir"  -ForegroundColor DarkGray
	. "$targetNugetExe" install DataverseCmdlets -Version $version -Source "$artefactsSourceUrl" -OutputDirectory "$targetPackagesDir"
} else { # Install the latest version.
	Write-Host "Installing latest DataverseCmdlets"
	Write-Host ".. $targetNugetExe install DataverseCmdlets -Source $artefactsSourceUrl -OutputDirectory $targetPackagesDir"  -ForegroundColor DarkGray
	. "$targetNugetExe" install DataverseCmdlets -Source "$artefactsSourceUrl" -OutputDirectory "$targetPackagesDir"
	
	# Derive the latest version # from the installed packages. Other powershell scripts call this one and expect the version variable to be set.
	$version = (gci "$targetPackagesDir\DataverseCmdlets.*" | sort Name -Desc | select Name -First 1 | % {$_.Name.Substring($_.Name.IndexOf(".")+1)})
}

Write-Host "Finished installing DataverseCmdlets v$version"