import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ApplicantDenounceManagementComponent } from './applicant-denounce-management.component';
import { ApplicantDenounceManagementRoutingModule } from './applicant-denounce-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [
    ApplicantDenounceManagementComponent,
    CreateComponent,
    DetailComponent,
  ],
  imports: [
    CommonModule,
    ApplicantDenounceManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class ApplicantDenounceManagementModule {}
