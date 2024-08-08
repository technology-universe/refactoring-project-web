import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DenounceDocProcStepRoutingModule } from './denounce-doc-proc-step-routing.module';
import { DenounceDocProcStepComponent } from '@app/pages/denounce-management/denounce-doc-proc-step/denounce-doc-proc-step.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { DenounceManagementModule } from '@app/pages/denounce-management/denounce-management.module';


@NgModule({
  declarations: [DenounceDocProcStepComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DenounceDocProcStepRoutingModule,
    DenounceManagementModule,
  ]
})
export class DenounceDocProcStepModule { }
