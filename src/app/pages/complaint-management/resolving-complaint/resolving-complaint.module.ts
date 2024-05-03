import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ResolvingComplaintRoutingModule } from './resolving-complaint-routing.module';
import { ResolvingComplaintComponent } from './resolving-complaint.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [ResolvingComplaintComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ResolvingComplaintRoutingModule,
    ComplaintManagementModule,
  ],
})
export class ResolvingComplaintModule {}
