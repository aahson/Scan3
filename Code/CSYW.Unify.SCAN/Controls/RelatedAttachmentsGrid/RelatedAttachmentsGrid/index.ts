import {IInputs, IOutputs} from "./generated/ManifestTypes"; 

import * as React from 'react'; 

import * as ReactDOM from 'react-dom'; 

import { AttachmentsGrid } from './DETAILSLIST-SIMPLE' ; 

 

export class RelatedAttachmentsGrid implements ComponentFramework.StandardControl<IInputs, IOutputs> { 

    private _container: any 

    constructor() 

    { 

 

    } 

 

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void, state: ComponentFramework.Dictionary, container:HTMLDivElement) 

    { 

        this._container = container 

    } 

     

    public updateView(context: ComponentFramework.Context<IInputs>): void 

    { 

        let incidentid=context.parameters.incidentid?.raw ; 

        let appProps: any    

        appProps = { 

            incidentid: incidentid, 

            pcfContext:context 

        }; 

        const queryString = window.location.search;
        const urlParams = new URLSearchParams(queryString);

        if(!appProps.incidentid && urlParams.has('id'))
        {
            appProps.incidentid  = urlParams.get('id');
        }
        else
        {
            console.log('RelatedAttachmentsGrid PCF control', 'could not get incidentid from binding or from url');
        }

        ReactDOM.render(React.createElement(AttachmentsGrid, appProps), this._container); 

    } 

 

    public getOutputs(): IOutputs 

    { 

        return {}; 

    } 

     

    public destroy(): void 

    { 

         

    } 

} 