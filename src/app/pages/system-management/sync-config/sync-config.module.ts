import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SyncConfigRoutingModule } from './sync-config-routing.module';
import { SyncConfigComponent } from './sync-config.component';
import { SyncJobComponent } from './tab/sync-job/sync-job.component';
import { SyncTaskComponent } from './tab/sync-task/sync-task.component';
import { TaskDetailComponent } from './tab/sync-task/task-detail/task-detail.component';
import { TaskCreateComponent } from './tab/sync-task/task-create/task-create.component';
import { JobCreateComponent } from './tab/sync-job/job-create/job-create.component';
import { JobDetailComponent } from './tab/sync-job/job-detail/job-detail.component';
import { SyncLogComponent } from './tab/sync-log/sync-log/sync-log.component';
import { SortModalComponent } from './sort-modal/sort-modal.component';

@NgModule({
  declarations: [
    SyncConfigComponent,
    SyncJobComponent,
    SyncTaskComponent,
    TaskDetailComponent,
    TaskCreateComponent,
    JobCreateComponent,
    JobDetailComponent,
    SyncLogComponent,
    SortModalComponent,
  ],
  imports: [CommonModule, SyncConfigRoutingModule, SharedModule, ReusedModule],
})
export class SyncConfigModule {}
