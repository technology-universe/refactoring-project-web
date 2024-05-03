import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { SubmitDepartmentLeaderComponent } from './submit-department-leader.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: SubmitDepartmentLeaderComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SubmitDepartmentLeaderRoutingModule {}
