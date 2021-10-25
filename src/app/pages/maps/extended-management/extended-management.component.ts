import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { MapsComponent } from './maps/maps.component';
import { SelectionComponent } from './selection/selection.component';

@Component({
  selector: 'app-extended-management',
  templateUrl: './extended-management.component.html',
  styleUrls: ['./extended-management.component.scss']
})
export class ExtendedManagementComponent implements OnInit {
  @ViewChild(MapsComponent) _mapComponent: MapsComponent;
  @ViewChild(SelectionComponent) _selectionComponent: SelectionComponent;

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
    this._mapComponent.subscribeFromSelectionExtended(data);
  }

}
