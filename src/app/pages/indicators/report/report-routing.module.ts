import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { ReportComponent } from './report.component';
import { ViewDataComponent } from './view-data/view-data.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ReportComponent },
  { path: 'view-data/:id', canActivate: [AuthGuard], component: ViewDataComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportRoutingModule { }
