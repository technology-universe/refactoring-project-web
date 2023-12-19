import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', redirectTo: 'management', pathMatch: 'full' },
      {
        path: 'management',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./management/management.module').then(
            (m) => m.ManagementModule
          ),
      },
      {
        path: 'team',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./team/team.module').then((m) => m.TeamModule),
      },
      {
        path: 'plan',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./plan/plan.module').then((m) => m.PlanModule),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InspectionRoutingModule {}
