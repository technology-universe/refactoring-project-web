import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ViolationLetterDocProcStepRoutingModule } from './violation-letter-doc-proc-step-routing.module';
import { ViolationManagementModule } from '@app/pages/violation-management/violation-management.module';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { ViolationLetterDocProcStepComponent } from '@app/pages/violation-management/violation-letter-doc-proc-step/violation-letter-doc-proc-step.component';


@NgModule({
  declarations: [ViolationLetterDocProcStepComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ViolationLetterDocProcStepRoutingModule,
    ViolationManagementModule
  ]
})
export class ViolationLetterDocProcStepModule { }
