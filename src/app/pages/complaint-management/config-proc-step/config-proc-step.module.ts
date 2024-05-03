import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ConfigProcStepManagementRoutingModule } from './config-proc-step-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ConfigProcStepComponent } from './config-proc-step.component';
import { CreateProcStepComponent } from './create-proc-step/create-proc-step.component';
import { ConfigUserComponent } from './config-user/config-user.component';
import { ConfigModalComponent } from './config-user/config-modal/config-modal.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [
    ConfigProcStepComponent,
    CreateProcStepComponent,
    ConfigUserComponent,
    ConfigModalComponent,
  ],
  imports: [
    CommonModule,
    ConfigProcStepManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
  ],
})
export class ConfigProcStepManagementModule {}
