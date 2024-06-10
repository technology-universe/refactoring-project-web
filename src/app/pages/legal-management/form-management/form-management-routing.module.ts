import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { FormManagementComponent } from './form-management.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: FormManagementComponent },
  {
    path: 'form-1',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./form-1/target.module').then((m) => m.TargetModule),
  },
  {
    path: 'form-2',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./form-2/target.module').then((m) => m.TargetModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FormManagementRoutingModule {}
