import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { MeetingMinutesResultManagementComponent } from '@app/pages/denounce-management/meeting-minutes-result-management/meeting-minutes-result-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: MeetingMinutesResultManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MeetingMinutesResultManagementRoutingModule { }
