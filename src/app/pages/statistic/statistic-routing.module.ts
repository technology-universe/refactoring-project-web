import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo:'example',
    pathMatch: 'full',
  },
  {
    path: 'example',
    canLoad:[AuthGuard], loadChildren: () => import('./statistic/tab-report-example.module').then(m => m.TabReportExampleModule)
  },
  {
    path: 'create',
    canLoad:[AuthGuard], loadChildren: () => import('./creat-statistic/tab-report.module').then(m => m.TabReportModule)
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StatisticRoutingModule { }
