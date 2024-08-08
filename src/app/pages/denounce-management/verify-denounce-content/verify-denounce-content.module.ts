import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { VerifyDenounceContentRoutingModule } from './verify-denounce-content-routing.module';
import { VerifyDenounceContentComponent } from './verify-denounce-content.component';
import { DenounceManagementModule } from '../denounce-management.module';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [VerifyDenounceContentComponent, CreateComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    VerifyDenounceContentRoutingModule,
    DenounceManagementModule,
    AutoFormModule,
  ],
})
export class VerifyDenounceContentModule {}
