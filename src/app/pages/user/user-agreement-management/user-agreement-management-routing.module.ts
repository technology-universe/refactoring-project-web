import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserAgreementManagementComponent } from './user-agreement-management.component';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: UserAgreementManagementComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserAgreementManagementRoutingModule { }
