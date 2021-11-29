import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { BusinessProcessPermissionRoutingModule } from './business-process-permission-routing.module';
import { BusinessProcessPermissionComponent } from './business-process-permission.component';
import { SelectionUserComponent } from './selection-user/selection-user.component';
import { BaseStepPermissionComponent } from './base-step-permission/base-step-permission.component';
import { CreateComponent } from './base-step-permission/create/create.component';


@NgModule({
  declarations: [BusinessProcessPermissionComponent, SelectionUserComponent, BaseStepPermissionComponent, CreateComponent],
  imports: [
    CommonModule,
    BusinessProcessPermissionRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class BusinessProcessPermissionModule { }
