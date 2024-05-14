import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { MeetingMinutesManagementComponent } from './meeting-minutes-discuss-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: MeetingMinutesManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MeetingMinutesManagementRoutingModule {}
