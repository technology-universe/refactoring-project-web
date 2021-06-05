import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ZoningManagementRoutingModule } from './zoning-management-routing.module';
import { ZoningManagementComponent } from './zoning-management.component';


@NgModule({
  declarations: [ZoningManagementComponent],
  imports: [
    CommonModule,
    ZoningManagementRoutingModule
  ]
})
export class ZoningManagementModule { }
