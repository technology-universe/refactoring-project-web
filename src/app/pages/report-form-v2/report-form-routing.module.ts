import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'report-form', pathMatch: 'full' },
  {
    path: 'management',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./management/management.module').then((m) => m.ManagementModule),
  },
  {
    path: 'provision',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./reporting/reporting.module').then((m) => m.ReportingModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportFormRoutingModule {}
