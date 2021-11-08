import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { SelectionHeaderComponent } from './selection-header/selection-header.component';
import { DatalistExtendedComponent } from './datalist-extended/datalist-extended.component'
@Component({
  selector: 'app-extended',
  templateUrl: './extended.component.html',
  styleUrls: ['./extended.component.scss']
})
export class ExtendedComponent implements OnInit {
  // @ViewChild(SelectionHeaderComponent) _selectionHeaderComponent: SelectionHeaderComponent;
  @ViewChild(DatalistExtendedComponent) _datalistExtendedComponent: DatalistExtendedComponent;
  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {id: ""};
  constructor() { }

  ngOnInit(): void {
  }

  onSelectedExtendedObjClass(data: ObjClassEvent){
    this.selectionExtendedLayer = data.objClass;
    this.publishSelectionExtendedObjClass(data);
  }
  publishSelectionExtendedObjClass(data: ObjClassEvent) {
    switch(data.objClass.code){
      case "Inspection":
        this._datalistExtendedComponent.subscribeFromSelectionExtended(data);
        break;
      default:
        this._datalistExtendedComponent.subscribeFromSelectionExtended(data);
    }
    
    // this._selectionHeaderComponent.subscribeFromSelectionExtended(data);
  }
}
