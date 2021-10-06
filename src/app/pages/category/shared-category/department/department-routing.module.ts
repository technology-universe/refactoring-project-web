import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { HideComponent } from './hide/hide.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'hide', canActivate: [AuthGuard], component: HideComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DepartmentRoutingModule { }
