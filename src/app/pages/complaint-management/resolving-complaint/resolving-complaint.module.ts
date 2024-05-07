import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ResolvingComplaintRoutingModule } from './resolving-complaint-routing.module';
import { ResolvingComplaintComponent } from './resolving-complaint.component';
import { ComplaintManagementModule } from '../complaint-management.module';
import { DetailComponent } from './detail/detail.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [ResolvingComplaintComponent, DetailComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ResolvingComplaintRoutingModule,
    ComplaintManagementModule,
  ],
})
export class ResolvingComplaintModule {}
