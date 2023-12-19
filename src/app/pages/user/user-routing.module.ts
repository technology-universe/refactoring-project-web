import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { UpdateInforComponent } from './update-infor/update-infor.component';
import { UpdatePwdComponent } from './update-pwd/update-pwd.component';
import { ScheduleComponent } from './schedule/schedule.component';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'detail',
        pathMatch: 'full',
      },
      { path: 'detail', component: MainComponent },
      {
        path: 'schedule',
        component: ScheduleComponent,
      },
      {
        path: 'change-password',
        component: UpdatePwdComponent,
      },
      {
        path: 'update-information',
        component: UpdateInforComponent,
      },
      {
        path: 'user-agreement',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './user-agreement-management/user-agreement-management.module'
          ).then((m) => m.UserAgreementManagementModule),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}
