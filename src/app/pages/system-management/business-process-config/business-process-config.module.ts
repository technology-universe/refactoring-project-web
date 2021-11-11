import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BusinessProcessConfigRoutingModule } from './business-process-config-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { BusinessProcessConfigComponent } from './business-process-config.component';
import { SelectionHeaderComponent } from './selection-header/selection-header.component';
import { SelectionModalComponent } from './selection-header/selection-modal/selection-modal.component';
import { SelectboxApsComponent } from './selection-header/selection-modal/selectbox-aps/selectbox-aps.component';
import { ConfigProcStepComponent } from './config-proc-step/config-proc-step.component';
import { CreateProcStepComponent } from './config-proc-step/create-proc-step/create-proc-step.component';

@NgModule({
  declarations: [BusinessProcessConfigComponent, SelectionHeaderComponent, SelectionModalComponent, SelectboxApsComponent, ConfigProcStepComponent, CreateProcStepComponent],
  imports: [
    CommonModule,
    BusinessProcessConfigRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class BusinessProcessConfigModule { }
