import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormManagementRoutingModule } from './form-management-routing.module';
import { FormManagementComponent } from './form-management.component';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';
import { CreateComponent } from './create-page/legislation-doc-01PCTN-data/create/create.component';
import { LegislationDoc01PCTNDataComponent } from './create-page/legislation-doc-01PCTN-data/legislation-doc-01PCTN-data.component';
import { TargetComponent } from './create-page/target.component';

@NgModule({
  declarations: [
    FormManagementComponent,
    TargetComponent,
    LegislationDoc01PCTNDataComponent,
    CreateComponent,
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
