import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LogSystemRoutingModule } from './log-user-requirement-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { LogUserRequirementComponent } from './log-user-requirement.component';
import { DatabaseComponent } from './database/database.component';
import { SortModalComponent } from './sort-modal/sort-modal.component';

@NgModule({
  declarations: [
    LogUserRequirementComponent,
    DatabaseComponent,
    SortModalComponent,
  ],
  imports: [CommonModule, LogSystemRoutingModule, SharedModule, ReusedModule],
})
export class LogUserRequirementModule {}
