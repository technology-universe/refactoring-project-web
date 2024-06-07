import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LetterDocProcStepRoutingModule } from './letter-doc-proc-step-routing.module';
import { LetterManagementModule } from '@app/pages/letter-management/letter-management.module';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { LetterDocProcStepComponent } from '@app/pages/letter-management/letter-doc-proc-step/letter-doc-proc-step.component';


@NgModule({
  declarations: [LetterDocProcStepComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    LetterDocProcStepRoutingModule,
    LetterManagementModule
  ]
})
export class LetterDocProcStepModule { }
