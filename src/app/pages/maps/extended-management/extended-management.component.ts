import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { MapsComponent } from './selection-header/maps/maps.component';
import { SelectionHeaderComponent } from './selection-header/selection-header.component';
@Component({
  selector: 'app-extended-management',
  templateUrl: './extended-management.component.html',
  styleUrls: ['./extended-management.component.scss']
})
export class ExtendedManagementComponent implements OnInit {
  @ViewChild(SelectionHeaderComponent) _selectionHeaderComponent: SelectionHeaderComponent;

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
    this._selectionHeaderComponent.subscribeFromSelectionExtended(data);
  }

}
