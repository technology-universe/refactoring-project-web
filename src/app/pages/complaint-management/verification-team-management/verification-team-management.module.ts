import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { VerificationTeamManagementRoutingModule } from './verification-team-management-routing.module';
import { VerificationTeamManagementComponent } from './verification-team-management.component';
import { ComplaintManagementModule } from '../complaint-management.module';
import { DetailComponent } from './detail/detail.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CreateComponent } from './create/create.component';
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { CheckboxModule } from 'primeng/checkbox';
@NgModule({
  declarations: [
    VerificationTeamManagementComponent,
    DetailComponent,
    CreateComponent,
    ConfigModalComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    VerificationTeamManagementRoutingModule,
    ComplaintManagementModule,
    AutoFormModule,
    CheckboxModule,
  ],
})
export class VerificationTeamManagementModule {}
