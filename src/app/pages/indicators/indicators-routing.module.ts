import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { YearComponent } from './year/year.component';
import { IconComponent } from './icon/icon.component';

const routes: Routes = [
  { path: '', redirectTo: 'planning', pathMatch: 'full' },
  { path: 'planning', canLoad:[AuthGuard], loadChildren: () => import('./planning/planning.module').then(m => m.PlanningModule) },
  { path: 'target', canLoad:[AuthGuard], loadChildren: () => import('./target/target.module').then(m => m.TargetModule) },
  { path: 'value-target', canLoad:[AuthGuard], loadChildren: () => import('./value-target/value-target.module').then(m => m.ValueTargetModule) },
  { path: 'report', canLoad:[AuthGuard], loadChildren: () => import('./report/report.module').then(m => m.ReportModule) },
  { path: 'year', canActivate: [AuthGuard], component: YearComponent },
  { path: 'icon', canActivate: [AuthGuard], component: IconComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IndicatorsRoutingModule { }
