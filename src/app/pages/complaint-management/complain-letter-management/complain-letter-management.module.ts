import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ComplainLetterManagementComponent } from './complain-letter-management.component';
import { ComplaintLetterManagementRoutingModule } from './complain-letter-management-routing.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateComponent } from './create/create.component';
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { CheckboxModule } from 'primeng/checkbox';
import { DetailComponent } from './detail/detail.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [
    ComplainLetterManagementComponent,
    CreateComponent,
    DetailComponent,
    ConfigModalComponent,
  ],
  imports: [
    CommonModule,
    ComplaintLetterManagementRoutingModule,
    ComplaintManagementModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    CheckboxModule,
  ],
})
export class ComplaintLetterManagementModule {}
