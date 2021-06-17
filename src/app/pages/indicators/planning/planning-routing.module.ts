import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PlanningComponent } from './planning.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: PlanningComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlanningRoutingModule { }
