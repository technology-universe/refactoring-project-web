import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjClassEvent } from '../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';

@Component({
  selector: 'app-obj-field-management',
  templateUrl: './obj-field-management.component.html',
  styleUrls: ['./obj-field-management.component.scss']
})
export class ObjFieldManagementComponent implements OnInit {
  selectedObjClass: LayerListModel;

  @ViewChild(ObjFieldConfigComponent) _objFieldConfigComponent: ObjFieldConfigComponent;

  constructor() { }

  ngOnInit(): void {
  }
  onSelectedObjClass(data: ObjClassEvent) {
    this.selectedObjClass = data.objClass as LayerListModel;
    this.publishEventToObjFieldConfig(this.selectedObjClass);
  }

  publishEventToObjFieldConfig(data: LayerListModel){
    this._objFieldConfigComponent.onSubscribeSelectedLayer(data);
  }
}
