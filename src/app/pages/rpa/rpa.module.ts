import { NgModule } from '@angular/core';
import { RpaComponent } from './rpa.component';
import { RpaRoutingModule } from './rpa-routing.module';
import { ScriptListComponent } from './script-list/script-list.component';
import { ScriptFormComponent } from './script-form/script-form.component';
import { ScheduleModalComponent } from './schedule-modal/schedule-modal.component';
import { LogModalComponent } from './log-modal/log-modal.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    RpaComponent,
    ScriptListComponent,
    ScriptFormComponent,
    ScheduleModalComponent,
    LogModalComponent,
  ],
  imports: [RpaRoutingModule, SharedModule, ReusedModule, ReactiveFormsModule],
})
export class RpaModule {}
