import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { UserAgreementManagementComponent } from './user-agreement-management.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: UserAgreementManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserAgreementManagementRoutingModule { }
