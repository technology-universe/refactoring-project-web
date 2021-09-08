import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CriteriaConfigRoutingModule } from './criteria-config-routing.module';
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
    CriteriaConfigRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class CriteriaConfigModule { }
