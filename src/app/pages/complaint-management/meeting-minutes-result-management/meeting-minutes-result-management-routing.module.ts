import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { MeetingMinutesResultManagementComponent } from './meeting-minutes-result-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: MeetingMinutesResultManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MeetingMinutesResultManagementRoutingModule {}
