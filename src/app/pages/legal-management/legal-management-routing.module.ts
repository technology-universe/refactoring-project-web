import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'target', pathMatch: 'full' },
  {
    path: 'category',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./category/category.module').then((m) => m.CategoryModule),
  },
  {
    path: 'target',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./target/target.module').then((m) => m.TargetModule),
  },
  {
    path: 'form-1',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./form-1/form-management.module').then(
        (m) => m.FormManagementModule
      ),
  },
  {
    path: 'form-2',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./form-2/form-management.module').then(
        (m) => m.FormManagementModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LegalManagementRoutingModule {}
