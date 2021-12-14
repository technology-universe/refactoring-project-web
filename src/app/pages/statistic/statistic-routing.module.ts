import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo:'data',
    pathMatch: 'full',
  },
  // {
  //   path: 'example',
  //   canLoad:[AuthGuard], loadChildren: () => import('./statistic/tab-report-example.module').then(m => m.TabReportExampleModule)
  // },
  // {
  //   path: 'create',
  //   canLoad:[AuthGuard], loadChildren: () => import('./creat-statistic/tab-report.module').then(m => m.TabReportModule)
  // },
  {
    path: 'data',
    canLoad:[AuthGuard], loadChildren: () => import('./data/data.module').then(m => m.DataModule)
  },
  {
    path: 'profile-license',
    canLoad:[AuthGuard], loadChildren: () => import('./profile-license/profile-license.module').then(m => m.ProfileLicenseModule)
  },
  {
    path: 'sample',
    canLoad:[AuthGuard], loadChildren: () => import('./sample/sample.module').then(m => m.SampleModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StatisticRoutingModule { }
