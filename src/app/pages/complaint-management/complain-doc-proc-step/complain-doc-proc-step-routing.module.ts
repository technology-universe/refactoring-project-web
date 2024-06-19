import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ComplainDocProcStepComponent } from './complain-doc-proc-step.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ComplainDocProcStepComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ComplainDocProcStepRoutingModule {}
