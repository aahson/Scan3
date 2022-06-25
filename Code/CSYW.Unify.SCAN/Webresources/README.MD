**Typescript transcompilation target version**
- Target compilation is ES5 due to some users using IE11, we can target ES6/ES2015 but we need to becareful which feature sets we include (use https://caniuse.com/ or https://kangax.github.io/compat-table/es6/ to check ES6 compatability)
- Once a communique has been broadcoasted indicating users should be using IE Edge Chromium (version > 79) we can safely target ES6/ES2015.
- Currently the identified lowest version of Edge in the organisation is IE Edge 96 which allows us to support ES7/ES2016

***Working on Visual Studio***
- The Typescript version is derived from the Microsoft.TypeScript.MSBuild version (currently 4.7.4) restored from Nuget (defined in the package.config file within the Webresources csproj)
- Note: might be issues with Intellisense if you use Resharper on the null-condition (?.) operator
