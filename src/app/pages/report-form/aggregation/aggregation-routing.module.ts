import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { AggregationComponent } from './aggregation.component';
import { DetailComponent } from './detail/detail.component';
import { MainComponent } from './main/main.component';


const routes: Routes = [
  // { path: '', canActivate: [AuthGuard], component: AggregationComponent },
  { path: '', canActivate: [AuthGuard], component: MainComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AggregationRoutingModule { }
