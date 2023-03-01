import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjClassEvent } from '../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';

@Component({
  selector: 'app-obj-field-management',
  templateUrl: './obj-field-management.component.html',
  styleUrls: ['./obj-field-management.component.scss']
})
export class ObjFieldManagementComponent implements OnInit {
  selectedObjClass: LayerListModel;

  @ViewChild(ObjFieldConfigComponent) _objFieldConfigComponent: ObjFieldConfigComponent;
  @ViewChild(ObjClassSelectionComponent) _objClassSelectionComponent: ObjClassSelectionComponent;
  constructor() { }

  ngOnInit(): void {
  }
  onSelectedObjClass($event) {
    if($event){
      this.selectedObjClass = $event.objClass as LayerListModel;
      this.publishEventToObjFieldConfig(this.selectedObjClass);
    }else{
      this.selectedObjClass = {code: 'null'} as LayerListModel;
      this.publishEventToObjFieldConfig(this.selectedObjClass);
    }
  }
  onChangeFields(){
    this._objClassSelectionComponent.loadData()
    console.log('change');
  }

  publishEventToObjFieldConfig(data: LayerListModel){
    this._objFieldConfigComponent.onSubscribeSelectedLayer(data);
  }
}
