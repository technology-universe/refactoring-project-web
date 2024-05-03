import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DialogueResultManagementRoutingModule } from './dialogue-result-management-routing.module';
import { DialogueResultManagementComponent } from './dialogue-result-management.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [DialogueResultManagementComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    DialogueResultManagementRoutingModule,
    ComplaintManagementModule,
  ],
})
export class DialogueResultManagementModule {}
