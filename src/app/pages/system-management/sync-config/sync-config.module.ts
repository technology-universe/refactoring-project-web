import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module'
import { SyncConfigRoutingModule } from './sync-config-routing.module';
import { SyncConfigComponent } from './sync-config.component';


@NgModule({
  declarations: [SyncConfigComponent],
  imports: [
    CommonModule,
    SyncConfigRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class SyncConfigModule { }
