import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ExtendedManagementRoutingModule } from './extended-management-routing.module';

import { ExtendedManagementComponent } from './extended-management.component';
import { MapsComponent } from './maps/maps.component';
import { SelectionExtendedComponent } from './selection-extended/selection-extended.component';
import { FormComponent } from './maps/form/form.component';

@NgModule({
  declarations: [ExtendedManagementComponent, MapsComponent, SelectionExtendedComponent, FormComponent],
  imports: [
    CommonModule,
    ExtendedManagementRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ExtendedManagementModule { }
