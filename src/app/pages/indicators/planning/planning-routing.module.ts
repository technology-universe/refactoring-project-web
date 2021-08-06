import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { PlanningComponent } from './planning.component';
import { CreateComponent } from './create/create.component';
import { AddDataComponent } from './add-data/add-data.component';
import { PlanningTimeComponent } from './planning-time/planning-time.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: PlanningComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'add-data/:id', canActivate: [AuthGuard], component: AddDataComponent },
  { path: 'time/:id', canActivate: [AuthGuard], component: PlanningTimeComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PlanningRoutingModule { }
