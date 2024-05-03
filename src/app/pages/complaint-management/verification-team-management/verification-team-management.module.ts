import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { VerificationTeamManagementRoutingModule } from './verification-team-management-routing.module';
import { VerificationTeamManagementComponent } from './verification-team-management.component';
import { ComplaintManagementModule } from '../complaint-management.module';

@NgModule({
  declarations: [VerificationTeamManagementComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    VerificationTeamManagementRoutingModule,
    ComplaintManagementModule,
  ],
})
export class VerificationTeamManagementModule {}
