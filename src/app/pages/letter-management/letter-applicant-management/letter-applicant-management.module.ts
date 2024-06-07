import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LetterApplicantManagementRoutingModule } from './letter-applicant-management-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { LetterApplicantManagementComponent } from '@app/pages/letter-management/letter-applicant-management/letter-applicant-management.component';

@NgModule({
  declarations: [DetailComponent, CreateComponent,LetterApplicantManagementComponent],
  imports: [
    CommonModule,
    LetterApplicantManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class LetterApplicantManagementModule { }
