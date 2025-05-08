import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DepartmentPermissionGuard } from '@app/core/guard/department-permission.guard';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'management', pathMatch: 'full' },
  {
    path: 'management',
    canLoad: [AuthGuard],
    canActivateChild: [DepartmentPermissionGuard],
    loadChildren: () =>
      import('./management/management.module').then((m) => m.ManagementModule),
  },
  {
    path: 'team',
    canLoad: [AuthGuard],
    canActivateChild: [DepartmentPermissionGuard],
    loadChildren: () => import('./team/team.module').then((m) => m.TeamModule),
  },
  {
    path: 'team_v2',
    canLoad: [AuthGuard],
    canActivateChild: [DepartmentPermissionGuard],
    loadChildren: () =>
      import('./team_v2/team-v2.module').then((m) => m.TeamV2Module),
  },
  {
    path: 'plan',
    canLoad: [AuthGuard],
    canActivateChild: [DepartmentPermissionGuard],
    loadChildren: () => import('./plan/plan.module').then((m) => m.PlanModule),
  },
  {
    path: 'recommend',
    canLoad: [AuthGuard],
    canActivateChild: [DepartmentPermissionGuard],
    loadChildren: () =>
      import('./recommend/recommend.module').then((m) => m.RecommendModule),
  },
  {
    path: 'statistic',
    canLoad: [AuthGuard],
    canActivateChild: [DepartmentPermissionGuard],
    loadChildren: () =>
      import('./statistic/statistic.module').then((m) => m.StatisticModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InspectionRoutingModule {}
