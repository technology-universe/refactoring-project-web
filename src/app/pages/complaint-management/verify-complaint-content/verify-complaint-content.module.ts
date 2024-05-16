import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { VerifyComplaintContentRoutingModule } from './verify-complaint-content-routing.module';
import { VerifyComplaintContentComponent } from './verify-complaint-content.component';
import { ComplaintManagementModule } from '../complaint-management.module';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [VerifyComplaintContentComponent, CreateComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    VerifyComplaintContentRoutingModule,
    ComplaintManagementModule,
    AutoFormModule,
  ],
})
export class VerifyComplaintContentModule {}
