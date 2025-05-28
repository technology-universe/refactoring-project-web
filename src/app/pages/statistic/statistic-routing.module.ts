import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ProfileLicenseType } from '@app/shared/enums/profile-license.enum';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'data',
    pathMatch: 'full',
  },
  {
    path: 'data',
    canLoad: [AuthGuard],
    loadChildren: () => import('./data/data.module').then((m) => m.DataModule),
  },
  {
    path: 'data-dynamic',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./data-dynamic/data.module').then((m) => m.DataDynamicModule),
  },
  {
    path: 'statistic-v2',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./statistic-v2/data.module').then((m) => m.StatisticV2Module),
  },
  {
    path: 'profile',
    canLoad: [AuthGuard],
    data: {
      type: ProfileLicenseType.HS,
    },
    loadChildren: () =>
      import('./profile-license/profile-license.module').then(
        (m) => m.ProfileLicenseModule
      ),
  },
  {
    path: 'license',
    data: {
      type: ProfileLicenseType.GP,
    },
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./profile-license/profile-license.module').then(
        (m) => m.ProfileLicenseModule
      ),
  },
  {
    path: 'sample',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./sample/sample.module').then((m) => m.SampleModule),
  },
  {
    path: 'inspection',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./inspection/inspection.module').then((m) => m.InspectionModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StatisticRoutingModule {}
