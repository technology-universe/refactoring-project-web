import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { UpdateInforComponent } from './update-infor/update-infor.component';
import { UpdatePwdComponent } from './update-pwd/update-pwd.component';
import { ScheduleComponent } from './schedule/schedule.component';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { POCEnvironmentGuard } from '@app/core/guard/poc-environment.guard';

const routes: Routes = [
  { path: '', redirectTo: 'detail', pathMatch: 'full' },
  { path: 'detail', canActivate: [AuthGuard], component: MainComponent },
  {
    path: 'schedule/:id',
    canActivate: [AuthGuard],
    component: ScheduleComponent,
  },
  {
    path: 'change-password',
    canActivate: [AuthGuard],
    component: UpdatePwdComponent,
  },
  {
    path: 'update-information',
    canActivate: [AuthGuard],
    component: UpdateInforComponent,
  },
  {
    path: 'user-agreement',
    canLoad: [AuthGuard, POCEnvironmentGuard],
    loadChildren: () =>
      import(
        './user-agreement-management/user-agreement-management.module'
      ).then((m) => m.UserAgreementManagementModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}
