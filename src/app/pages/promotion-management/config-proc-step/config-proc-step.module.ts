import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ConfigProcStepComponent } from './config-proc-step.component';
import { ConfigUserComponent } from './config-user/config-user.component';
import { ConfigModalComponent } from './config-user/config-modal/config-modal.component';
import { DropdownModule } from 'primeng/dropdown';
import { CreateComponent } from './create/create.component';
import { ConfigProcStepRoutingModule } from '@app/pages/promotion-management/config-proc-step/config-proc-step-routing.module';

@NgModule({
  declarations: [
    ConfigProcStepComponent,
    ConfigUserComponent,
    ConfigModalComponent,
    CreateComponent
  ],
  imports: [
    CommonModule,
    ConfigProcStepRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    DropdownModule,
  ],
})
export class ConfigProcStepModule {}
