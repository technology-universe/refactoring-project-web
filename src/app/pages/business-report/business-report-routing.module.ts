import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'sample', pathMatch: 'full' },
  { path: 'sample', canLoad:[AuthGuard], loadChildren: () => import('./sample/sample.module').then(m => m.SampleModule) },
  { path: 'provide-infor', canLoad:[AuthGuard], loadChildren: () => import('./provide-infor/provide-infor.module').then(m => m.ProvideInforModule) },
  { path: 'data-synthesis', canLoad:[AuthGuard], loadChildren: () => import('./data-synthesis/data-synthesis.module').then(m => m.DataSynthesisModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessReportRoutingModule { }
