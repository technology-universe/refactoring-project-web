import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LetterManagementRoutingModule } from './letter-management-routing.module';
import { CreateComponent } from './create/create.component';
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { LetterManagementComponent } from '@app/pages/letter-management/letter-management/letter-management.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CheckboxModule } from 'primeng/checkbox';
import { LetterManagementModule } from '@app/pages/letter-management/letter-management.module';

@NgModule({
  declarations: [CreateComponent, ConfigModalComponent, LetterManagementComponent],
  imports: [
    CommonModule,
    LetterManagementRoutingModule,
    LetterManagementModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    CheckboxModule,
  ]
})
export class LettersManagementModule { }
