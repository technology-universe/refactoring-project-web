import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { AssignAdmstrProcedComponent } from './assign-admstr-proced/assign-admstr-proced.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: MainComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  { path: 'assign/:id', canActivate: [AuthGuard], component: AssignAdmstrProcedComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LegalDocRoutingModule { }
