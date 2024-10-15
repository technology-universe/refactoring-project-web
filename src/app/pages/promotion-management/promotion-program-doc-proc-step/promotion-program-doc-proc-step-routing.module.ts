import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PromotionProgramDocProcStepComponent } from '@app/pages/promotion-management/promotion-program-doc-proc-step/promotion-program-doc-proc-step.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: PromotionProgramDocProcStepComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PromotionProgramDocProcStepRoutingModule { }
