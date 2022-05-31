import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
// import { AggregationComponent } from './aggregation.component';
import { MainComponent } from './main/main.component';
import { BusinessListComponent } from './business-list/business-list.component';
import { ReportFormComponent } from './business-list/report-form/report-form.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainComponent },
  { path: 'business-list', canActivate: [AuthGuard], component: BusinessListComponent },
  { path: 'business-list/:id', canActivate: [AuthGuard], component: ReportFormComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AggregationRoutingModule { }
