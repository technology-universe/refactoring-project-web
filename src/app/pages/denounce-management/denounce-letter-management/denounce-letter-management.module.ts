import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DenounceLetterManagementRoutingModule } from './denounce-letter-management-routing.module';
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { CreateComponent } from './create/create.component';
import { DenounceLetterManagementComponent } from '@app/pages/denounce-management/denounce-letter-management/denounce-letter-management.component';
import { DenounceManagementModule } from '@app/pages/denounce-management/denounce-management.module';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CheckboxModule } from 'primeng/checkbox';


@NgModule({
  declarations: [
    DenounceLetterManagementComponent,
    CreateComponent,
    ConfigModalComponent,
  ],
  imports: [
    CommonModule,
    DenounceLetterManagementRoutingModule,
    DenounceManagementModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    CheckboxModule,
  ],
})
export class DenounceLetterManagementModule { }
