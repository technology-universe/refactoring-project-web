import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConfigComponent } from './config/config.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'user', pathMatch: 'full' },
  { path: 'user', canLoad:[AuthGuard], loadChildren: () => import('./user/user.module').then(m => m.UserModule) },
  { path: 'permission', canLoad:[AuthGuard], loadChildren: () => import('./permission/permission.module').then(m => m.PermissionModule) },
  { path: 'mail', canLoad:[AuthGuard], loadChildren: () => import('./mail/mail.module').then(m => m.MailModule) },
  { path: 'config', canActivate: [AuthGuard], component: ConfigComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SystemManagementRoutingModule { }
