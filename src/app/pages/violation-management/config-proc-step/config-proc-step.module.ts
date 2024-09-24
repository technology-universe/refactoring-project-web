import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConfigProcStepRoutingModule } from './config-proc-step-routing.module';
import { CreateProcStepComponent } from './create-proc-step/create-proc-step.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DropdownModule } from 'primeng/dropdown';
import { ConfigProcStepComponent } from '@app/pages/violation-management/config-proc-step/config-proc-step.component';
import { ConfigUserComponent } from './config-user/config-user.component';
import { ConfigModalComponent } from './config-user/config-modal/config-modal.component';


@NgModule({
  declarations: [CreateProcStepComponent,ConfigProcStepComponent, ConfigUserComponent, ConfigModalComponent],
  imports: [
    CommonModule,
    ConfigProcStepRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
  ]
})
export class ConfigProcStepModule { }
