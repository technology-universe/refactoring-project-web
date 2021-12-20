import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LogSystemRoutingModule } from './log-system-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { LogSystemComponent } from './log-system.component';
import { SystemComponent } from './tabs/system/system.component';
import { DatabaseComponent } from './tabs/database/database.component';
import { FileComponent } from './tabs/file/file.component';
import { SyncComponent } from './tabs/sync/sync.component';
import { SortModalComponent } from './sort-modal/sort-modal.component';
import { DetailComponent } from './tabs/database/detail/detail.component';

@NgModule({
  declarations: [LogSystemComponent, SystemComponent, DatabaseComponent, FileComponent, SyncComponent, SortModalComponent, DetailComponent],
  imports: [
    CommonModule,
    LogSystemRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class LogSystemModule { }
