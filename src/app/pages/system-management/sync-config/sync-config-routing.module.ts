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
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', redirectTo: 'job', pathMatch: 'full' },
      { path: ':id', component: SyncConfigComponent },
      { path: 'job/create', component: JobCreateComponent },
      { path: 'job/detail/:id', component: JobDetailComponent },
      { path: 'job/update/:id', component: JobCreateComponent },
      { path: 'task/create', component: TaskCreateComponent },
      { path: 'task/detail/:id', component: TaskDetailComponent },
      { path: 'task/update/:id', component: TaskCreateComponent },
      { path: 'log', component: SyncLogComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SyncConfigRoutingModule {}
