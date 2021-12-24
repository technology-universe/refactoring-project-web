import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { TeamComponent } from './team.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: TeamComponent },
  { path: 'create', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate:[AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TeamRoutingModule { }
