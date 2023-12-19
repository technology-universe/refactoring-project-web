import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { YearComponent } from './year/year.component';
import { IconComponent } from './icon/icon.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', redirectTo: 'planning-forecast', pathMatch: 'full' },
      // Giao diện cũ
      {
        path: 'planning',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./planning/planning.module').then((m) => m.PlanningModule),
      },
      {
        path: 'target',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./target/target.module').then((m) => m.TargetModule),
      },
      {
        path: 'value-target',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./planning/planning.module').then((m) => m.PlanningModule),
      },
      {
        path: 'report',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./planning/planning.module').then((m) => m.PlanningModule),
      },
      { path: 'year', component: YearComponent },
      { path: 'icon', component: IconComponent },

      // Giao diện mới
      {
        path: 'planning-forecast',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./planning-forecast/planning-forecast.module').then(
            (m) => m.PlanningForecastModule
          ),
      },
      {
        path: 'add-data',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./value-target/value-target.module').then(
            (m) => m.ValueTargetModule
          ),
      },
      {
        path: 'view-report',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./report/report.module').then((m) => m.ReportModule),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IndicatorsRoutingModule {}
