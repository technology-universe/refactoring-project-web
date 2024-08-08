import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ResolvingDenounceRoutingModule } from './resolving-denounce-routing.module';
import { ResolvingDenounceComponent } from './resolving-denounce.component';
import { DenounceManagementModule } from '../denounce-management.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [ResolvingDenounceComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ResolvingDenounceRoutingModule,
    DenounceManagementModule,
  ],
})
export class ResolvingDenounceModule {}
