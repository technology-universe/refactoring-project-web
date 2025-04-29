import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainComponent } from './main/main.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'PermissionGroup', pathMatch: 'full' },
  {
    path: 'PermissionGroup',
    canActivate: [AuthGuard],
    component: MainComponent,
  },
  {
    path: 'user',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./user-saas/user.module').then((m) => m.UserModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PermissionV2RoutingModule {}
