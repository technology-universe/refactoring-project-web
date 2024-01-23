import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ObjClassExtendManagementRoutingModule } from './obj-class-extend-management-routing.module';
import { ObjClassExtendManagementComponent } from './obj-class-extend-management.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';
import { ObjClassExtendedComponent } from './obj-class-extended/obj-class-extended.component';
import { CreateObjClassComponent } from './obj-class-extended/create/create.component';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { UpdateComponent } from './obj-field-config/update/update.component';
import { ConstraintConfigComponent } from './obj-field-config/constraint-config/constraint-config.component';
import { CreateComponent } from './obj-field-config/create/create.component';
import { CopyObjClassComponent } from './obj-class-extended/copy/copy.component';

@NgModule({
  declarations: [
    ObjClassExtendManagementComponent,
    ObjClassSelectionComponent,
    ObjClassExtendedComponent,
    ObjFieldConfigComponent,
    UpdateComponent,
    ConstraintConfigComponent,
    CreateComponent,
    CreateObjClassComponent,
    CopyObjClassComponent
  ],
  imports: [
    CommonModule,
    ObjClassExtendManagementRoutingModule,
    SharedModule,
    ReusedModule,
  ],
})
export class ObjClassExtendManagementModule {}
