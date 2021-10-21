import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjClassEvent } from '../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';

@Component({
  selector: 'app-field-config',
  templateUrl: './field-config.component.html',
  styleUrls: ['./field-config.component.scss']
})
export class FieldConfigComponent implements OnInit {
  selectedObjClass: LayerListModel;

  // @ViewChild(CriteriaSelectionComponent) criteriaSelectionComponent;
  // @ViewChild(ObjTypesListComponent) objTypesListComponent;

  constructor() {}

  ngOnInit(): void {
  }

  onSelectedObjClass(data: ObjClassEvent) {
    this.selectedObjClass = data.objClass as LayerListModel;
    this.publishEventToCriteria(this.selectedObjClass);
  }

  publishEventToCriteria(data: LayerListModel){
    // this.criteriaSelectionComponent.subscribeFromMain(data);
    // this.objTypesListComponent.subscribeOnChangeObjClass(data);
  }

}
