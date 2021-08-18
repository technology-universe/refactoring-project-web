import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { ReportComponent } from './report.component';
import { PlanningTimeComponent } from './planning-time/planning-time.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ReportComponent },
  { path: 'time/:id', canActivate: [AuthGuard], component: PlanningTimeComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportRoutingModule { }
