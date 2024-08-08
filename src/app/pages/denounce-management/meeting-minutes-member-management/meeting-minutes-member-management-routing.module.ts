import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { MeetingMinutesMemberManagementComponent } from '@app/pages/denounce-management/meeting-minutes-member-management/meeting-minutes-member-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: MeetingMinutesMemberManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MeetingMinutesMemberManagementRoutingModule { }
