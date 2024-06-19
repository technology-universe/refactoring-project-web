import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MeetingMinutesMemberManagementRoutingModule } from './meeting-minutes-member-management-routing.module';
import { MeetingMinutesMemberManagementComponent } from './meeting-minutes-member-management.component';
import { ComplaintManagementModule } from '../complaint-management.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { CreateMemberComponent } from './create-member/create-member.component';
import { DetailMemberComponent } from './detail-member/detail-member.component';
import { CreateDiscussComponent } from './create-discuss/create-discuss.component';

@NgModule({
  declarations: [
    MeetingMinutesMemberManagementComponent,
    CreateComponent,
    DetailComponent,
    CreateMemberComponent,
    DetailMemberComponent,
    CreateDiscussComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    MeetingMinutesMemberManagementRoutingModule,
    ComplaintManagementModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    CheckboxModule,
    DropdownModule,
  ],
})
export class MeetingMinutesMemberManagementModule {}
