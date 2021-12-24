import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManagementRoutingModule } from './management-routing.module';
import { ManagementComponent } from './management.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { FormComponent } from './create/form/form.component'

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedModule } from '@app/pages/maps/extended/extended.module';

@NgModule({
  declarations: [ManagementComponent, CreateComponent, DetailComponent, FormComponent],
  imports: [
    CommonModule,
    ManagementRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule
  ]
})
export class ManagementModule { }
