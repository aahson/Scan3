**Typescript transcompilation target version**
- Target compilation is ES5 due to some users using IE11, we can target ES6/ES2015 but we need to becareful which feature sets we include (use https://caniuse.com/ or https://kangax.github.io/compat-table/es6/ to check ES6 compatability)
- Once a communique has been broadcoasted indicating users should be using IE Edge Chromium (version > 79) we can safely target ES6/ES2015.
- Currently the identified lowest version of Edge in the organisation is IE Edge 96 which allows us to support ES7/ES2016

***Working on Visual Studio***
- The Typescript version is derived from the Microsoft.TypeScript.MSBuild version (currently 4.7.4) restored from Nuget (defined in the package.config file within the Webresources csproj)
- Note: might be issues with Intellisense if you use Resharper on the null-condition (?.) operator

***Build process: WIP***
- go to the root folder for Webresources "$unify-products-scan\Code\CSYW.Unify.SCAN\Webresources"
- enter command `npm install -g rollup` // install rollup.js globally
- enter command `npm install` // to resolve dev dependencies
- enter command `npm run build` // to build hs_scan.js to the dist folder

***TypseScript structure***
- Always have a index.ts (barrel file) in each folder structure
- The index.ts just needs to export all from the folder 
- In the build file `script/hs_scan.ts` remember to include to folders / files you want to compile
- Remember to add the import to the `export default` object dictionary


***Working on Visual Studio***
- Navigate to "Tools" > "Options".
- Select "Text Editor" on the left pane.
- Expand "JavaScript/TypeScript".
- Choose "Linting" > "General"
- Check the "Enable ESLint" box to enable it. Uncheck it to disable it. Select "OK" when you're done.

***Working in VS Code***
- Install ESLint extension (https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)