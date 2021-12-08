import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { PlanningForecastComponent } from './planning-forecast.component';
import { CreateComponent } from './create/create.component';

const routes: Routes = [
    { path: '', canActivate: [AuthGuard], component: PlanningForecastComponent },
    { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
    { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  ];
  
  @NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
  })
  export class PlanningForecastRoutingModule { }
  