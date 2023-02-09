import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ObjClassManagementRoutingModule } from './obj-class-management-routing.module';
import { ObjClassManagementComponent } from './obj-class-management.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { UpdateComponent } from './obj-field-config/update/update.component';
import { ConstraintConfigComponent } from './obj-field-config/constraint-config/constraint-config.component';
import { GroupObjClassSelectionComponent } from './group-obj-class-selection/group-obj-class-selection.component';
import { CreateComponent as GroupCreateComponent } from './group-obj-class-selection/create/create.component';
import { CreateObjClassComponent } from './obj-class-selection/create/create.component';

@NgModule({
  declarations: [
    ObjClassManagementComponent,
    ObjClassSelectionComponent,
    ObjFieldConfigComponent,
    UpdateComponent,
    ConstraintConfigComponent,
    GroupObjClassSelectionComponent,
    GroupCreateComponent,
    CreateObjClassComponent,
  ],
  imports: [CommonModule, ObjClassManagementRoutingModule, SharedModule, ReusedModule],
})
export class ObjClassManagementModule {}
