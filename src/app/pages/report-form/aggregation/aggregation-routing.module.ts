import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
// import { AggregationComponent } from './aggregation.component';
import { MainComponent } from './main/main.component';
import { BusinessListComponent } from './business-list/business-list.component';
import { ReportFormComponent } from './business-list/report-form/report-form.component';
import { AggregationDetailComponent } from './aggregation-detail/aggregation-detail.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: MainComponent },
      { path: 'business-list', component: BusinessListComponent },
      { path: 'business-list/:id', component: ReportFormComponent },
      { path: 'aggregation-detail', component: AggregationDetailComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AggregationRoutingModule {}
