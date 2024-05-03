import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { VerifyComplaintContentRoutingModule } from './verify-complaint-content-routing.module';
import { VerifyComplaintContentComponent } from './verify-complaint-content.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [VerifyComplaintContentComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    VerifyComplaintContentRoutingModule,
    ComplaintManagementModule,
  ],
})
export class VerifyComplaintContentModule {}
