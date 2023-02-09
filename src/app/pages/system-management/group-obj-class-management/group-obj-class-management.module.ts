import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GroupObjClassManagementRoutingModule } from './group-obj-class-management-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { ObjClassSelectionComponent as CreateObjClassSelectionComponent } from './create/obj-class-selection/obj-class-selection.component';
import { ObjClassSelectionComponent as DetailObjClassSelectionComponent } from './detail/obj-class-selection/obj-class-selection.component';
import { TreeTableModule } from 'primeng/treetable';

@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent, CreateObjClassSelectionComponent, DetailObjClassSelectionComponent],
  imports: [
    CommonModule,
    GroupObjClassManagementRoutingModule,
    SharedModule,
    ReusedModule,
    TreeTableModule
  ],
})
export class GroupObjClassManagementModule {}
