import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ObjClassManagementRoutingModule } from './obj-class-management-routing.module';
import { ObjClassManagementComponent } from './obj-class-management.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';
import { GroupObjClassSelectionComponent } from './group-obj-class-selection/group-obj-class-selection.component';
import { CreateComponent as GroupCreateComponent } from './group-obj-class-selection/create/create.component';
import { CreateObjClassComponent } from './obj-class-selection/create/create.component';
import { CopyObjClassComponent } from './obj-class-selection/copy/copy.component';

@NgModule({
  declarations: [
    ObjClassManagementComponent,
    ObjClassSelectionComponent,
    GroupObjClassSelectionComponent,
    GroupCreateComponent,
    CreateObjClassComponent,
    CopyObjClassComponent
  ],
  imports: [
    CommonModule,
    ObjClassManagementRoutingModule,
    SharedModule,
    ReusedModule,
  ],
})
export class ObjClassManagementModule {}
