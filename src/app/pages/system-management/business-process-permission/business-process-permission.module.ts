import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { BusinessProcessPermissionRoutingModule } from './business-process-permission-routing.module';
import { BusinessProcessPermissionComponent } from './business-process-permission.component';
import { SelectionBaseStepComponent } from './selection-base-step/selection-base-step.component';
import { ConfigUserComponent } from './config-user/config-user.component';
import { ConfigModalComponent } from './config-user/config-modal/config-modal.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    BusinessProcessPermissionComponent,
    SelectionBaseStepComponent,
    ConfigUserComponent,
    ConfigModalComponent,
  ],
  imports: [
    CommonModule,
    BusinessProcessPermissionRoutingModule,
    SharedModule,
    ReusedModule,
    DropdownModule,
  ],
})
export class BusinessProcessPermissionModule {}
