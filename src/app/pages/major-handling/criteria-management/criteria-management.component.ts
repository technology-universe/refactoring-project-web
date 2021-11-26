import { Component, OnInit, ViewChild } from '@angular/core';
import { AdmstrProcedSectorModel, CriteriaModel } from '../shared/models/bp.model';
import { MainCriteriaSelectionComponent } from './main-criteria-selection/main-criteria-selection.component';
import { SubCriteriaListComponent } from './sub-criteria-list/sub-criteria-list.component';

@Component({
  selector: 'app-criteria-management',
  templateUrl: './criteria-management.component.html',
  styleUrls: ['./criteria-management.component.scss']
})
export class CriteriaManagementComponent implements OnInit {
  selectedProcedSector: any
  @ViewChild(MainCriteriaSelectionComponent) mainCriteriaSelectionComponent;
  @ViewChild(SubCriteriaListComponent) subCriteriaListComponent;

  constructor() { }

  ngOnInit(): void {
  }

  onSelectedProcedSector(data: any){
    this.selectedProcedSector = data.procedSector 
    this.publishEventToCriteria(this.selectedProcedSector);
  }

  publishEventToCriteria(data: AdmstrProcedSectorModel){
    this.mainCriteriaSelectionComponent.subscribeFromProcedSector(data);
    this.subCriteriaListComponent.subscribeOnChangeProcedSector(data);
  }

  onSelectedCriteria(data: any) {
    this.publishEventToCriteriaChild(data)
  }

  publishEventToCriteriaChild(data: CriteriaModel){
    this.subCriteriaListComponent.subscribeOnChangeCriteria(data);
  }
}
