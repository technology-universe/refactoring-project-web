import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { PlanningComponent } from './planning.component';
import { CreateComponent } from './create/create.component';
import { AddDataComponent } from './add-data/add-data.component';
import { PlanningTimeComponent } from './planning-time/planning-time.component';
import { ViewReportComponent } from './view-report/view-report.component';
import { Report1Component } from './view-report/report1/report1.component';
import { Report2Component } from './view-report/report2/report2.component';
import { Report3Component } from './view-report/report3/report3.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: PlanningComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'add-data/:id', canActivate: [AuthGuard], component: AddDataComponent },
  { path: 'time/:id', canActivate: [AuthGuard], component: PlanningTimeComponent },
  { path: 'view-report', canActivate: [AuthGuard], component: ViewReportComponent },
/*   { path: 'view-report/report1', canActivate: [AuthGuard], component: Report1Component },
  { path: 'view-report/report2', canActivate: [AuthGuard], component: Report2Component },
  { path: 'view-report/report3', canActivate: [AuthGuard], component: Report3Component } */
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlanningRoutingModule { }
