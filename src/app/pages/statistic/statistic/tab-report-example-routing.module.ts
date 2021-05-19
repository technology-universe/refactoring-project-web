import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { StatisticComponent } from './statistic.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: StatisticComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabReportExampleRoutingModule { }
