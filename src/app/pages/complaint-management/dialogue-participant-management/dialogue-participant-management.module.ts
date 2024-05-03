import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DialogueParticipantManagementRoutingModule } from './dialogue-participant-management-routing.module';
import { DialogueParticipantManagementComponent } from './dialogue-participant-management.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [DialogueParticipantManagementComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DialogueParticipantManagementRoutingModule,
    ComplaintManagementModule,
  ],
})
export class DialogueParticipantManagementModule {}
