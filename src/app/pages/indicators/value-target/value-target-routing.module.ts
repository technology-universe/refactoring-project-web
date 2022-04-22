import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { ValueTargetComponent } from './value-target.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ValueTargetComponent },
  { path: ':id', canActivate: [AuthGuard], component: ValueTargetComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ValueTargetRoutingModule { }
