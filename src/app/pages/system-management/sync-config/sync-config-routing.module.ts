import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { SyncConfigComponent } from './sync-config.component';
import { JobCreateComponent } from './tab/sync-job/job-create/job-create.component';
import { JobDetailComponent } from './tab/sync-job/job-detail/job-detail.component';
import { SyncLogComponent } from './tab/sync-log/sync-log/sync-log.component';
import { TaskCreateComponent } from './tab/sync-task/task-create/task-create.component';
import { TaskDetailComponent } from './tab/sync-task/task-detail/task-detail.component';

const routes: Routes = [
  { path: '', redirectTo: 'task', pathMatch: 'full' },
  { path: ':id', canActivate: [AuthGuard], component: SyncConfigComponent },
  { path: 'job/create', canActivate: [AuthGuard], component: JobCreateComponent },
  { path: 'job/detail/:id', canActivate: [AuthGuard], component: JobDetailComponent },
  { path: 'job/update/:id', canActivate: [AuthGuard], component: JobCreateComponent},
  { path: 'task/create', canActivate: [AuthGuard], component: TaskCreateComponent },
  { path: 'task/detail/:id', canActivate: [AuthGuard], component: TaskDetailComponent },
  { path: 'task/update/:id', canActivate: [AuthGuard], component: TaskCreateComponent},
  { path: 'log', canActivate: [AuthGuard], component: SyncLogComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SyncConfigRoutingModule { }
