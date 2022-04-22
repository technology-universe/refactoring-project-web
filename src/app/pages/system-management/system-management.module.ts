import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SystemManagementRoutingModule } from './system-management-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SystemManagementRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class SystemManagementModule { }
