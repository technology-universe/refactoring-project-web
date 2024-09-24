import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ViolationLetterDocProcStepComponent } from '@app/pages/violation-management/violation-letter-doc-proc-step/violation-letter-doc-proc-step.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: ViolationLetterDocProcStepComponent,
      },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ViolationLetterDocProcStepRoutingModule { }
