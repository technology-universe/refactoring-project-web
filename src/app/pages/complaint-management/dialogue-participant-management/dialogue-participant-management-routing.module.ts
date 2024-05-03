import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DialogueParticipantManagementComponent } from './dialogue-participant-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: DialogueParticipantManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DialogueParticipantManagementRoutingModule {}
