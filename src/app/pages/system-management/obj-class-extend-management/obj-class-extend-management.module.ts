import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ObjClassExtendManagementRoutingModule } from './obj-class-extend-management-routing.module';
import { ObjClassExtendManagementComponent } from './obj-class-extend-management.component';
import { ObjClassSelectionComponent } from './obj-class-selection/obj-class-selection.component';
import { ObjClassExtendedComponent } from './obj-class-extended/obj-class-extended.component';
import { CreateObjClassComponent } from './obj-class-extended/create/create.component';
@NgModule({
  declarations: [
    ObjClassExtendManagementComponent, 
    ObjClassSelectionComponent, 
    ObjClassExtendedComponent,
    CreateObjClassComponent
  ],
  imports: [
    CommonModule,
    ObjClassExtendManagementRoutingModule,
    SharedModule,
    ReusedModule
  ]
})

export class ObjClassExtendManagementModule{}
