import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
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

  onSubscribeSelectionLayer(data) {
    this.selectionDataLayer = data.dataLayer;
    this.selectionExtendedLayer = data.extendLayer;
    console.log(this.selectionDataLayer)
    console.log(this.selectionExtendedLayer)
    this.publishSelectionLayer(data);
  }

  onSubscribeSelectionEnterpriseFromSelection(data) {
    this.selectionEnterprise = data;
    console.log(this.selectionEnterprise)
    this.publishSelectionEnterpriseToMaps(data);
  }

  onSubscribeSelectionEnterpriseFromMaps(data) {
    this.selectionEnterprise = data;
    console.log(this.selectionEnterprise)
    this.publishSelectionEnterpriseToSelection(data);
  }

  publishSelectionLayer(data) {
    this._mapComponent.subscribeFromSelectionLayer(data);
  }

  publishSelectionEnterpriseToMaps(data) {
    this._mapComponent.subscribeFromSelectionEnterprise(data);
  }

  publishSelectionEnterpriseToSelection(data) {
    this._selectionComponent.subscribeFromSelectionEnterprise(data);
  }

}
