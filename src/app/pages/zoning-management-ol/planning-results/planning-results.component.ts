import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
// import { MapsComponent } from './selection-header/maps/maps.component';
import { SelectionHeaderZoningComponent } from './selection-header-zoning/selection-header-zoning.component';

@Component({
  selector: 'planning-results',
  templateUrl: './planning-results.component.html',
  styleUrls: ['./planning-results.component.scss']
})
export class PlanningResultsComponent implements OnInit {

  @ViewChild(SelectionHeaderZoningComponent) _selectionHeaderComponent: SelectionHeaderZoningComponent;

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
