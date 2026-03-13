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
  // {
  //   path: 'publication',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import('./publication/publication.module').then(
  //       (m) => m.PublicationModule
  //     ),
  // },
  // {
  //   path: 'provision',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import('./provision/provision.module').then((m) => m.ProvisionModule),
  // },
  {
    path: 'provision',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./reporting/reporting.module').then((m) => m.ReportingModule),
  },
  // {
  //   path: 'aggregation',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import('./aggregation/aggregation.module').then(
  //       (m) => m.AggregationModule
  //     ),
  // },
  // {
  //   path: 'confirmation',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import('./confirmation/confirmation.module').then(
  //       (m) => m.ConfirmationModule
  //     ),
  // },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportFormRoutingModule {}
