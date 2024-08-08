import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { VerificationTeamManagementComponent } from '@app/pages/denounce-management/verification-team-management/verification-team-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: VerificationTeamManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VerificationTeamManagementRoutingModule { }
