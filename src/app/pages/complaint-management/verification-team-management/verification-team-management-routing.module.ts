import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { VerificationTeamManagementComponent } from './verification-team-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: VerificationTeamManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class VerificationTeamManagementRoutingModule {}
