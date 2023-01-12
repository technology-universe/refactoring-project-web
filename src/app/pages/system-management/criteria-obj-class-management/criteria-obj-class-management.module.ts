import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CriteriaObjClassManagementRoutingModule } from './criteria-obj-class-management-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';
import { CriteriaSelectionComponent } from './criteria-selection/criteria-selection.component';
import { ObjTypesListComponent } from './obj-types-list/obj-types-list.component';
import { CreateComponent } from './obj-types-list/create/create.component';


@NgModule({
  declarations: [MainComponent, ObjClassSelectionComponent, CriteriaSelectionComponent, ObjTypesListComponent, CreateComponent],
  imports: [
    CommonModule,
    CriteriaObjClassManagementRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class CriteriaObjClassManagementModule { }
