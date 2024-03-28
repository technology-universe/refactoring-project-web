import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ActivitySupervisionComponent } from './activity-supervision.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { SupervisorDiaryComponent } from './supervisor-diary/supervisor-diary.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ActivitySupervisionComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  { path: 'supervisorDiary/:id', canActivate: [AuthGuard], component: SupervisorDiaryComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ActivitySupervisionRoutingModule { }
