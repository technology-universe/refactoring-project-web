import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { UserAgreementManagementRoutingModule } from './user-agreement-management-routing.module';
import { UserAgreementManagementComponent } from './user-agreement-management.component';
import { ListPrivacyPolicyComponent } from './list-privacy-policy/list-privacy-policy.component';
import { ListTermsOfUserComponent } from './list-terms-of-use/list-terms-of-use.component';
import { DialogModule } from 'primeng/dialog';

@NgModule({
  declarations: [
    UserAgreementManagementComponent,
    ListPrivacyPolicyComponent,
    ListTermsOfUserComponent,
  ],
  imports: [
    CommonModule,
    UserAgreementManagementRoutingModule,
    SharedModule,
    ReusedModule,
    DialogModule,
  ],
  providers: [DatePipe],
})
export class UserAgreementManagementModule {}
