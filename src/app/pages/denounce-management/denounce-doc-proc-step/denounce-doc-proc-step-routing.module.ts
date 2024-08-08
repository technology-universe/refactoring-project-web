import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { DenounceDocProcStepComponent } from '@app/pages/denounce-management/denounce-doc-proc-step/denounce-doc-proc-step.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: DenounceDocProcStepComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DenounceDocProcStepRoutingModule { }
