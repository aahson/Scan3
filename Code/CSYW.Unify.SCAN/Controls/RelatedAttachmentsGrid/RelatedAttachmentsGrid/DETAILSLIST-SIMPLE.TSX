import * as React from 'react'; 
import {  ThemeProvider, PartialTheme, Checkbox, CommandBar, BaseSelectedItemsList, TagItemSuggestionBase, values, FontSizes } from '@fluentui/react'; 
import {  DetailsList,  DetailsListLayoutMode,  SelectionMode, Selection,  IColumn,  } from '@fluentui/react/lib/DetailsList'; 
import { Link } from '@fluentui/react/lib/Link'; 
import { Text } from '@fluentui/react/lib/Text';  

//initializeIcons(); 
export interface IDetailsListState { 
  columns: IColumn[]; 
  items: IDetailsListItem[];  
  announcedMessage?: string; 
  selectionDetails: {};  
} 

export interface IDetailsListItem { 
  key: string; 
  hs_attachmentid: string; 
  hs_link:string; 
  hs_attachmenttype:string; 
  hs_name:string; 
  hs_organisation: string; 
  hs_organisationname:string;
  relatedAgendaItem: string; 
  createdby: string; 
  url: string;
  entityName: string;
  parentId: string;
  parentEntity:string;
  entityType:string;
  friendlyName:string;
} 

const commandBarItems = [
  {
    key: 'print',
    text: 'Open selected documents',
    
  },

];
export class AttachmentsGrid extends React.Component<any, IDetailsListState> { 

  private _allItems: IDetailsListItem[]; 
  private _tempItems: IDetailsListItem[]; 
  private _spItems: IDetailsListItem[]; 
  private _selection: Selection;
  private _pcfContext:any; 
  private _incidentid: string; 
  private _announcedMessage: string="Loading..."; 
  private orgName: string;
  private sharepointQueryHead: string;
  private sharepointQueryEnd: string;
  
  constructor(props: any) { 

  super(props); 
  let _allItems: any[]=[]; 
  this._pcfContext= props.pcfContext; 
  this._incidentid = props.incidentid; 

  this._selection = new Selection({

    onSelectionChanged: () => this.setState
    (
      {selectionDetails: this._getSelectionDetails()}
    )
  });
  this._selection.setModal(true);

  let _incidentAttachmentsItems: any[]=[]; 
  let _relatedAgendaItemAttachmentsItems: any[]=[]; 
  let _relatedInformationRecordsAttachmentsItems: any[]=[]; 
  let _allAttachments: any[]=[]; 
  let _sharepointDocuments :  any[]=[];
  let sharepointQueryHead : string = "<fetch distinct='false' mapping='logical' returntotalrecordcount='true' page='1' count='100' no-lock='false' >"+
  "<entity name='sharepointdocument' ><attribute name='documentid' /><attribute name='fullname' /><attribute name='relativelocation' />"+
  "<attribute name='sharepointcreatedon' /><attribute name='ischeckedout' /><attribute name='filetype' /><attribute name='modified' />"+
  "<attribute name='sharepointmodifiedby' /><attribute name='servicetype' /><attribute name='absoluteurl' /><attribute name='title' />"+
  "<attribute name='author' /><attribute name='sharepointdocumentid' /><attribute name='readurl' /><attribute name='editurl' />"+
  "<attribute name='locationid' /><attribute name='iconclassname' /><attribute name='locationname' />"+
  "<order attribute='relativelocation' descending='false' /><filter><condition attribute='isrecursivefetch' operator='eq' value='0' />"+
  "</filter><link-entity name='hs_attachment' from='hs_attachmentid' to='regardingobjectid' alias='bb' ><filter type='and' >"+
  "<condition attribute='hs_attachmentid' operator='eq' uitype='hs_attachmentid' value='";
  let sharepointQueryEnd : string =  "' /></filter></link-entity></entity></fetch>" ;
              
  const _incidentAttachmentsfetchXml: string ="<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>"+
  "<entity name='hs_attachment'><attribute name='hs_attachmentid' /><attribute name='hs_name' /><attribute name='createdon' />"+
  "<attribute name='hs_attachmenttype' /><attribute name='hs_organisation' />"+
  "<attribute name='hs_link' /><attribute name='createdby' />"+
  "<link-entity name='incident' from='incidentid' to='hs_case' link-type='inner' alias='p'><filter type='and'>"+
  "<condition attribute='incidentid' operator='eq' uiname='as' uitype='incident' value='"+this._incidentid+"' />"+
  "</filter><attribute name='incidentid' /><attribute name='hs_referringagency' /><link-entity name='account' "+ 
  "from='accountid' to='accountid' link-type='inner' alias='p1' ><attribute name='name' /></link-entity></link-entity>"+
  "<link-entity name='systemuser' from='systemuserid' to='createdby' link-type='inner' alias='p2' >"+
    "<attribute name='firstname' /></link-entity><link-entity name='hs_attachmenttype' from='hs_attachmenttypeid' to='hs_attachmenttype' alias='p3'>"+
  "<attribute name='hs_name' /></link-entity></entity></fetch>";

  const _informationRecordAttachmentsfetchXml: string = "<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>"+
    "<entity name='hs_attachment'><attribute name='hs_attachmentid' /><attribute name='hs_name' /><attribute name='createdon' />"+
    "<attribute name='hs_attachmenttype' /><attribute name='hs_organisation' />"+
    "<attribute name='hs_link' /><attribute name='createdby' />"+
    "<filter type='and'><condition attribute='hs_informationrecord' operator='not-null' />"+
    "</filter><link-entity name='hs_informationrecord' from='hs_informationrecordid' to='hs_informationrecord' link-type='inner' alias='p' >"+
    "<filter type='and'><condition attribute='hs_case' operator='eq'  uitype='incident' value='"+this._incidentid+"' /></filter>"+
    "<attribute name='hs_agency' /><attribute name='hs_meetingdate' />"+
    "<attribute name='hs_informationrecordid' /><link-entity name='account' from='accountid' to='hs_agency' link-type='inner' alias='p1' > "+
    "<attribute name='name' /></link-entity><link-entity name='hs_agendaitem' from='hs_agendaitemid' to='hs_agendaitem' alias='p4' >"+
    "<attribute name='hs_name' /></link-entity></link-entity>  <link-entity name='systemuser' from='systemuserid' to='createdby' link-type='inner' alias='p2' >"+
    "<attribute name='firstname' /></link-entity><link-entity name='hs_attachmenttype' from='hs_attachmenttypeid' to='hs_attachmenttype' alias='p3'>"+
    "<attribute name='hs_name' /></link-entity></entity></fetch>";

    const _agendaItemAttachmentsfetchXml: string = "<fetch version='1.0' output-format='xml-platform' mapping='logical' distinct='false'>"+
    "<entity name='hs_attachment'><attribute name='hs_attachmentid' /><attribute name='hs_name' /><attribute name='createdon' />"+
    "<attribute name='hs_attachmenttype' /><attribute name='hs_organisation' />"+
    "<attribute name='hs_link' /><attribute name='createdby' />"+
    "<filter type='and'><condition attribute='hs_agendaitem' operator='not-null' />"+
    "</filter><link-entity name='hs_agendaitem' from='hs_agendaitemid' to='hs_agendaitem' link-type='inner' alias='p' >"+
    "<filter type='and'><condition attribute='hs_case' operator='eq'  uitype='incident' value='"+this._incidentid+"' /></filter>"+
    "<attribute name='hs_agendaitemid' /><attribute name='hs_name'/><attribute name='hs_referringagency' /><attribute name='hs_starttime' /><link-entity name='account' from='accountid' to='hs_referringagency' link-type='inner' alias='p1' >"+
    "<attribute name='name' /></link-entity></link-entity>"+
    "<link-entity name='systemuser' from='systemuserid' to='createdby' link-type='inner' alias='p2' >"+
    "<attribute name='firstname' /></link-entity><link-entity name='hs_attachmenttype' from='hs_attachmenttypeid' to='hs_attachmenttype' alias='p3'>"+
    "<attribute name='hs_name' /></link-entity>"+
    " </entity></fetch>"       

  
  
this._pcfContext.webAPI.retrieveMultipleRecords('hs_attachment',"?fetchXml="+encodeURIComponent(_incidentAttachmentsfetchXml)).then
  ( 
    (results: any) => 
    {          
      _incidentAttachmentsItems=this.populateRecords(results,"ht_attachment","incident");   
      this._pcfContext.webAPI.retrieveMultipleRecords('hs_attachment',"?fetchXml="+encodeURIComponent(_agendaItemAttachmentsfetchXml)).then
      ( 
        (results: any) => 
        {                   
              _relatedAgendaItemAttachmentsItems=this.populateRecords(results,"ht_attachment","hs_agendaitem");  
              _allAttachments=_incidentAttachmentsItems.concat(_relatedAgendaItemAttachmentsItems); 
              this._pcfContext.webAPI.retrieveMultipleRecords('hs_attachment',"?fetchXml="+encodeURIComponent(_informationRecordAttachmentsfetchXml)).then
              ( 
                  (results: any) => 
                  {                
                      _relatedInformationRecordsAttachmentsItems=this.populateRecords(results,"ht_attachment","hs_informationrecord"); 
                      _allAttachments=_allAttachments.concat(_relatedInformationRecordsAttachmentsItems);
                      const forLoop = async (_: any) => {
                          for (let index = 0; index < _allAttachments.length; index++) 
                          {
                              const att_id = _allAttachments[index]['hs_attachmentid'];
                              const attachsp = await getSPdocsforHSAtt(_allAttachments[index],att_id);
                         
                          }
                      //    _sharepointDocuments.sort((itemA, itemB) =>
                      //               itemA.createdon.getTime() - itemB.createdon.getTime());  

                          _allAttachments = _sharepointDocuments;
                          if(_allAttachments==null ||_allAttachments.length>0) 
                          { 
                              this.setState({ items: _allAttachments });  
                          }
                          else
                          { 
                              this.setState({announcedMessage: "No documents found."});  
                          } 
                      }
                      
                    const getSPdocsforHSAtt = async  (_attachment:any,attachids:string) => {    
                    let _sharepointq = sharepointQueryHead+attachids+sharepointQueryEnd;
                    await this._pcfContext.webAPI.retrieveMultipleRecords('sharepointdocument',"?fetchXml="+encodeURIComponent(_sharepointq)).then(
                    (results: any) => {
                          for(let m=0;m<results.entities.length;m++)
                          {
                              let e = results.entities[m];
                      
                              _sharepointDocuments.push
                              ({
                                  hs_attachmenttype: _attachment['hs_attachmenttype'],
                                  hs_organisation: _attachment['hs_organisation'],
                                  hs_organisationname: _attachment['hs_organisationname'],
                                  parentId: _attachment['parentId'],//attachment
                                  parentEntity: _attachment['parentEntity'],//hardcoded
                                  entityType: "sharepointdocument",//hardcode
                                  hs_attachmentid: _attachment['hs_attachmentid'],
                                  key: e.documentid, //sharepoint
                                  hs_name: e.fullname,//sharepoint
                                  entityName: _attachment["entityName"], //hardcoded
                                  friendlyName: _attachment["friendlyName"],  //harcoded 
                                  relatedAgendaItem: _attachment["relatedAgendaItem"],//sharepoint
                                  createdby: e.author,//sharepoint
                                  hs_link: '',
                                  url: e.absoluteurl,//sharepoint
                                    
                              });
                          }
                      }
                    );
                  }

                  forLoop(_allAttachments);

                 }, 
                   (error: any) => 
                  { 
                      this.setState({ announcedMessage: "Error while fetching records" });  
                  }
              )   
        },
      );    
    }          
  );        
          

    this._allItems=_allAttachments;
    const columns: IColumn[] = [       

      {key: 'hs_name', name: 'Document', fieldName: 'hs_name', minWidth: 200, maxWidth: 300, isResizable: true, 
   
      onRender: item => (<Link style={{ fontSize: FontSizes.size14 }}  key={item}  onClick={() => this.getDocumentURL(item.key,item.entityType,item.url) }> {item.hs_name} </Link> ), 
      onColumnClick: this._onColumnClick },  

      {key: 'hs_attachmentid', name: 'Document linked to', fieldName: 'hs_attachmentid',  minWidth: 100, maxWidth: 175, isResizable: true, 
      onRender: item => (<Link style={{ fontSize: FontSizes.size14 }} key={item} onClick={() => this._pcfContext.navigation.openForm({entityName: item.parentEntity,entityId:item.parentId})}> 
      {item.friendlyName} </Link> ), onColumnClick: this._onColumnClick },  

   
  
      {key: 'relatedAgendaItem', name: 'Related Agenda Item', fieldName: 'relatedAgendaItem',minWidth: 200, maxWidth: 250, isResizable: true,
      onRender: (item: IDetailsListItem) => {return <span style={{ fontSize: FontSizes.size14 }}>{item.relatedAgendaItem}</span>; }, onColumnClick: this._onColumnClick }, 
  
     
      {key: 'hs_organisation', name: 'Organisation', fieldName: 'hs_organisation', minWidth: 200, maxWidth: 200, isResizable: true, 
      onRender: item => (<Link style={{ fontSize: FontSizes.size14 }} key={item} onClick={() => this._pcfContext.navigation.openForm({entityName: "account",entityId:item.hs_organisation})}> 
      {item.hs_organisationname}</Link> ), onColumnClick: this._onColumnClick },

      {key: 'hs_attachmenttype', name: 'Type', fieldName: 'hs_attachmenttype', minWidth: 100, maxWidth: 200, isResizable: true,data: 'number',
      onRender: (item: IDetailsListItem) => {return <span style={{ fontSize: FontSizes.size14 }}>{item.hs_attachmenttype}</span>; }, onColumnClick: this._onColumnClick },  
    
      {key: 'createdby', name: 'Created by', fieldName: 'createdby', minWidth: 100, maxWidth: 200, isResizable: true , data: 'number',
      onRender: (item: IDetailsListItem) => {return <span style={{ fontSize: FontSizes.size14 }}>{item.createdby}</span>; }, onColumnClick: this._onColumnClick },     

     ];    
          

       this.state = { 

            items: this._allItems,
            columns: columns,       
            announcedMessage: this._announcedMessage,
            selectionDetails: "",

        }; 
        (error: any) => { 
              alert(error.message);
        }     
  } //End Constructor

  private _getSelectionDetails(): string {

    const selectionCount = this._selection.getSelectedCount();

    switch (selectionCount) {
        case 0:
        return 'No items selected';
        case 1:
        return ('1 item selected: ' + (this._selection.getSelection()[0] as IDetailsListItem).hs_name);
        default:
        return `${selectionCount} items selected`;
  }
  
}

  public render(): JSX.Element { 

    const { columns,  items,  announcedMessage, selectionDetails} = this.state; 

              return (   
                  <div style={{ position: 'relative', maxHeight: '400px', overflow: "auto" }}> 
                  <CommandBar  items={commandBarItems} onClick={() => this.BulkPrint() }></CommandBar>
                    <DetailsList 
                      items={items}            
                      columns={columns} 
                      selectionMode={SelectionMode.multiple} 
                      selection={this._selection}
                      selectionPreservedOnEmptyClick={true}
                      getKey={this._getKey} 
                      setKey="none" 
                      layoutMode={DetailsListLayoutMode.justified}              
                      isHeaderVisible={true} 
                      onItemInvoked={(item:any)=>{               
                      this._pcfContext.navigation.openForm( 
                      {entityName: item.hs_attachment,entityId: item.key} 

                  ); 
             } 
            } 
          />   

           { !this.state.items.length && ( 
              <Text>{announcedMessage}</Text> 
              )} 

          </div>        
    ); 
  } 


public componentDidUpdate(previousProps: any, previousState: IDetailsListState) { } 

public componentDidMount() {}
 
ConvertDateTime(dt:Date):string{ 
    
    //let date: Date = new Date(dt);  
    return dt.toLocaleDateString();

  }


BulkPrint() { 

    if(this._selection.count==0)
    {
        alert("Please select atleast one document.");
    }

    for(let i=0;i<this._selection.count;i++)
    {
      let selectedItem = this._selection.getSelection()[i] as IDetailsListItem;
  
     this.getDocumentURL(
      
        selectedItem.key,
        "hs_attachment",
        selectedItem.url) 
     
    }
  }

   async getDocumentURL(id:string,entity:string,url:string) { 
        this._pcfContext.navigation.openUrl(url+"?web=1");
  }
 
  private populateRecords(results:any,entityName:string,parentEntity:string){  

  let attachmentItems_ : any[]=[];
  let allObjectAttachments : any[]=[];
   for (let i = 0; i < results.entities.length; i++) { 
        let parentId:string = ''; let referringAgency:string='';let referringAgencyName:string=''; let entityNameUserFriendly:string='';let relatedAI:string='';
        let e=results.entities[i];
        if(parentEntity == "incident")
        {
            parentId = e["p.incidentid"];
            referringAgency =  e["p.hs_referringagency"];
            referringAgencyName = e["p1.name"];
            entityNameUserFriendly = "Case";
            relatedAI="";
        }
        else if(parentEntity == "hs_agendaitem")
        {
            parentId = e["p.hs_agendaitemid"];
            referringAgency =  e["p.hs_referringagency"];
            referringAgencyName = e["p1.name"];
            entityNameUserFriendly = "Agenda Item";
            relatedAI=e["p.hs_name"];
        }
        else if (parentEntity == "hs_informationrecord")
        {
            parentId = e["p.hs_informationrecordid"];
            referringAgency =  e["p.hs_agency"];
            referringAgencyName = e["p1.name"];
            entityNameUserFriendly = "Information Record";
            relatedAI=e["p4.hs_name"];
        }
        
        attachmentItems_.push({
            
          hs_attachmenttype: e["p3.hs_name"],//attachment
          hs_organisation: referringAgency,//attachment
          hs_organisationname: referringAgencyName,//attachment
          parentId: parentId,//attachment
          parentEntity: parentEntity,//hardcoded
          entityType: "hs_attachment",//hardcode
          hs_attachmentid: e.hs_attachmentid,//attachmenT
          entityName: entityName, //hardcoded
          friendlyName: entityNameUserFriendly,  //harcoded
          relatedAgendaItem:relatedAI,
          hs_link: '',
        
        });
       

    } 
    return attachmentItems_;
} 


  private _getKey(item: any, index?: number): string { 
    return item.key; 
  } 

  private _onColumnClick = (ev: React.MouseEvent<HTMLElement>, column: IColumn): void => { 

    const { columns, items } = this.state; 
    const newColumns: IColumn[] = columns.slice(); 
    const currColumn: IColumn = newColumns.filter(currCol => column.key === currCol.key)[0]; 
    newColumns.forEach((newCol: IColumn) => { 
    if (newCol === currColumn) { 
      currColumn.isSortedDescending = !currColumn.isSortedDescending; 
      currColumn.isSorted = true; 
      this.setState({ 
      //  announcedMessage: `${currColumn.name} is sorted ${ 
       // currColumn.isSortedDescending ? 'descending' : 'ascending' }`, 
        }); 

    } 
    else { 
        newCol.isSorted = false; 
        newCol.isSortedDescending = true; 

    } 

    }); 

    const newItems = copyAndSort(items, currColumn.fieldName!, currColumn.isSortedDescending); 

    this.setState({ 
      columns: newColumns, 
      items: newItems, 
    }); 

  }; 

} 

 
function copyAndSort<T>(items: T[], columnKey: string, isSortedDescending?: boolean): T[] { 
  const key = columnKey as keyof T; 
  return items.slice(0).sort((a: T, b: T) => ((isSortedDescending ? a[key] < b[key] : a[key] > b[key]) ? 1 : -1)); 
} 