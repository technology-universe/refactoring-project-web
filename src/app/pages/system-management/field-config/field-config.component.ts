import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjClassEvent } from '../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';

@Component({
  selector: 'app-field-config',
  templateUrl: './field-config.component.html',
  styleUrls: ['./field-config.component.scss']
})
export class FieldConfigComponent implements OnInit {
  selectedObjClass: LayerListModel;

  @ViewChild(ObjFieldConfigComponent) _objFieldConfigComponent: ObjFieldConfigComponent;
  // @ViewChild(ObjTypesListComponent) objTypesListComponent;

  constructor() {}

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
