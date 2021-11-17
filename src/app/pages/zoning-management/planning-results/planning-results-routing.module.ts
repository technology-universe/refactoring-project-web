import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PlanningResultsComponent } from './planning-results.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate:[AuthGuard], component: PlanningResultsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlanningResultsRoutingModule { }
