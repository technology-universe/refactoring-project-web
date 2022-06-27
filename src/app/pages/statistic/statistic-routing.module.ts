import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo:'data',
    pathMatch: 'full',
  },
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
  },
  { 
    path: 'data-inspection', 
    canLoad:[AuthGuard], loadChildren: () => import('./data-inspection/data-inspection.module').then(m => m.DataInspectionModule) 
  },
  { 
    path: 'chemical-list', 
    canLoad:[AuthGuard], loadChildren: () => import('./chemical-list/chemical-list.module').then(m => m.ChemicalListModule) 
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StatisticRoutingModule { }
