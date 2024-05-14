import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MeetingMinutesManagementComponent } from './meeting-minutes-discuss-management.component';
import { MeetingMinutesManagementRoutingModule } from './meeting-minutes-discuss-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateComponent } from './create/create.component';
import { CheckboxModule } from 'primeng/checkbox';
import { ComplaintManagementModule } from '../complaint-management.module';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [
    MeetingMinutesManagementComponent,
    CreateComponent,
    DetailComponent,
  ],
  imports: [
    CommonModule,
    MeetingMinutesManagementRoutingModule,
    ComplaintManagementModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    CheckboxModule,
  ],
})
export class MeetingMinutesManagementModule {}
