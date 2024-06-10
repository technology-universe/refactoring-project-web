import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'target', pathMatch: 'full' },
  {
    path: 'target',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./target/target.module').then((m) => m.TargetModule),
  },
  {
    path: ':formCode',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./form-management/form-management.module').then(
        (m) => m.FormManagementModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LegalManagementRoutingModule {}
