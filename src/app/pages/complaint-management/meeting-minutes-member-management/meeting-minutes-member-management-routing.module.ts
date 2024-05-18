import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { MeetingMinutesMemberManagementComponent } from './meeting-minutes-member-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: MeetingMinutesMemberManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MeetingMinutesMemberManagementRoutingModule {}
