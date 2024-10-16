import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PromotionProgramDocProcStepRoutingModule } from './promotion-program-doc-proc-step-routing.module';
import { PromotionProgramDocProcStepComponent } from '@app/pages/promotion-management/promotion-program-doc-proc-step/promotion-program-doc-proc-step.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { PromotionManagementModule } from '@app/pages/promotion-management/promotion-management.module';


@NgModule({
  declarations: [PromotionProgramDocProcStepComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    PromotionProgramDocProcStepRoutingModule,
    PromotionManagementModule,
  ]
})
export class PromotionProgramDocProcStepModule { }
