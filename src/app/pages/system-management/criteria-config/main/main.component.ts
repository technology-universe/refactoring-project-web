import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjClassEvent, CriteriaEvent, CriteriaModel } from '../../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { CriteriaSelectionComponent } from '../criteria-selection/criteria-selection.component';
import { ObjTypesListComponent } from '../obj-types-list/obj-types-list.component';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  selectedObjClass: LayerListModel;

  @ViewChild(CriteriaSelectionComponent) criteriaSelectionComponent;
  @ViewChild(ObjTypesListComponent) objTypesListComponent;

  constructor() {}

  ngOnInit(): void {
  }

  onSelectedObjClass(data: ObjClassEvent) {
    this.selectedObjClass = data.objClass as LayerListModel;
    this.publishEventToCriteria(this.selectedObjClass);
  }

  publishEventToCriteria(data: LayerListModel){
    this.criteriaSelectionComponent.subscribeFromMain(data);
    this.objTypesListComponent.subscribeOnChangeObjClass(data);
  }

  onSelectedCriteria(data: CriteriaEvent){
    this.publishEventToObjTypeList(data.criteria);
  }

  publishEventToObjTypeList(data: CriteriaModel){
    this.objTypesListComponent.subscribeOnChangeCriteria(data);
  }

}
