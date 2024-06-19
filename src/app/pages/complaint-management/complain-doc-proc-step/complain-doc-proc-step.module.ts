import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ComplainDocProcStepRoutingModule } from './complain-doc-proc-step-routing.module';
import { ComplainDocProcStepComponent } from './complain-doc-proc-step.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [ComplainDocProcStepComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ComplainDocProcStepRoutingModule,
    ComplaintManagementModule,
  ],
})
export class ComplainDocProcStepModule {}
