import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormManagementRoutingModule } from './form-management-routing.module';
import { FormManagementComponent } from './form-management.component';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';
import { CreateComponent } from './create-page/receiving-citizens-02xld-data/create/create.component';
import { ReceivingCitizens02XLDDataComponent } from './create-page/receiving-citizens-02xld-data/receiving-citizens-02xld-data.component';
import { TargetComponent } from './create-page/target.component';
import { CreateByUpdateModeComponent } from './create-page/receiving-citizens-02xld-data/create-by-update-mode/create.component';

@NgModule({
  declarations: [
    FormManagementComponent,
    TargetComponent,
    ReceivingCitizens02XLDDataComponent,
    CreateComponent,
    CreateByUpdateModeComponent,
  ],
  imports: [
    CommonModule,
    FormManagementRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class FormManagementModule {}
