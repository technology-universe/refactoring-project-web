import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormManagementRoutingModule } from './form-management-routing.module';
import { FormManagementComponent } from './form-management.component';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';

@NgModule({
  declarations: [FormManagementComponent],
  imports: [
    CommonModule,
    FormManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class FormManagementModule {}
