import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BackupDataRoutingModule } from './backup-data-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { BackupDataComponent } from './backup-data.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [BackupDataComponent],
  imports: [
    CommonModule,
    BackupDataRoutingModule,
    SharedModule,
    ReusedModule,
    DropdownModule,
  ],
})
export class BackupDataModule {}
