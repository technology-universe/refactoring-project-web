import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ScheduleRoutingModule } from './schedule-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ScheduleComponent } from './schedule.component';
import { DayOffComponent } from './day-off/day-off.component';
import { WorkComponent } from './work/work.component';
import { CreateModalComponent } from './day-off/create-modal/create-modal.component'

@NgModule({
  declarations: [ScheduleComponent, DayOffComponent, WorkComponent, CreateModalComponent],
  imports: [
    CommonModule,
    ScheduleRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ScheduleModule { }
