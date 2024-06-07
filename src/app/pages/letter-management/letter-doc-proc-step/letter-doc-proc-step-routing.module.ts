import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { LetterDocProcStepComponent } from '@app/pages/letter-management/letter-doc-proc-step/letter-doc-proc-step.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: LetterDocProcStepComponent,
      },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LetterDocProcStepRoutingModule { }
