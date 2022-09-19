[![Build Status](https://dev.azure.com/csyw/Unify/_apis/build/status/unify-products-scan?branchName=develop)](https://dev.azure.com/csyw/Unify/_build?definitionId=479&branchName=develop)

# Introduction 

[Product Suspected Child Abuse and Neglect (SCAN)](https://dev.azure.com/csyw/Unify/_wiki/wikis/Unify%20Program%20wiki/2698/Product-SCAN)

# Getting Started
1.	Tools to use during development
    - Ensure the following tools are installed
        - Visual Studio 2019/2022
        - Typescript 4.7 for Visual Studio
        - NPM / nodeJs (optional tool to compile Typescript files)
        - XrmToolBox with the following plugins
            - Ribbon Workbench (to work with Ribbons)
            - SQL 4 CDS (to query data)
            - Document Template Manager (for managing document templates in the D365 environment)
            - Plugin Registration (to register plugins and manage SDK plugin steps)
            - Early Bound Generator (to generate or regenerate Early Bound Classes used within the plugins)
            - Plugin Trace Viewer (optional - to view plugin logs)
        - Telerik Fiddler Classic (to intercept HTTP requests - specifically JS / HTML web resources, and replace with local development version)
        - Powershell Core 7

2.	Software dependencies
    - Base solutions such as [Person Management](https://dev.azure.com/csyw/Unify/_release?_a=releases&view=mine&definitionId=151) and [Core](https://dev.azure.com/csyw/Unify/_release?_a=releases&view=all&definitionId=150) are required to be deployed to the target D365 environment 
3.	Latest releases
    - Release can be found under https://dev.azure.com/csyw/Unify/_release?_a=releases&view=mine&definitionId=154
    - Current SCAN solutions are deployed to https://unify-sit03.crm6.dynamics.com/ as managed solutions

# Build
- develop branch: this indicates what's been worked on in SCRUM sprints
- main branch: describes the current code artefacts deployed in the Production environment

# Test
- Plugin test are located under $/Code/CSYW.Unify.SCAN/Plugins.Tests, and can be triggered using `dotnet test` command under the specified folder

# Synopsis
This repository contains the following projects, each project type should have their markdowns files describing how to setup/run/develop on the project

- Code / Controls / Controls
    > Contains the custom developed PowerApps Component Framework (PCF) controls 
- Code / EarlyBoundClasses
    > Contains the generated Early Bound Classes using XrmToolbox's "Early Bound Generator" plugin
- Code / Plugins
    > Custom plugin code developed
- Code / Plugins.Test
    > Unit tests to verify the custom plugin code
- Code / Webresources
    > Source repository of the webresources used by the D365 solution (images/ HTML / Typescript)
    > The Typescript gets transcompiled into a JavasScript for this solution and is located under $/Code/CSYW.Unify.SCAN/Webresources/obj/hs_scan.js
    > This file is transcompiled in the Azure DevOps build pipeline and substituted in during the solution packaging process

- Data / SCAN-ReferenceData
    > Contains a list of reference data that is to imported to the target environment during the Azure DevOps Release pipeline (currently disabled)

- Document Templates
    > Contains a copy of document templates used by the SCAN solution (as opposed to just been managed in the D365 environment), this keeps track of how the document was altered in it's history

- Pipelines
    > contains the Azure DevOps build pipeline for the deployable artefact

- Portals / dcsyw-partner-portal
    > contains the export adx records from the DEV environment

- Solutions 
    > contains the extracted Solution from the DEV environment, so it may be packaged as managed/unmanaged solutions to be promoted to higher environments. The contents of this folder is extracted from the DEV environment using [XrmCIFramework](https://github.com/WaelHamze/xrm-ci-framework) 

- Tools
    > contains list of tools to facilitate the prescribed Application Lifecycle Management (ALM) strategy for Microsoft Power Platform products developed by the Department of Children, Youth Justice and Multicultural Affairs (DCYJMA) documented under [Unify-ALM-Adoption](https://dev.azure.com/csyw/Unify/_wiki/wikis/Unify%20Program%20wiki/2648/Unify-ALM-Adoption)

