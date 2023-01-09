import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SystemManagementRoutingModule } from './system-management-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { LgspConnectComponent } from './lgsp-connect/lgsp-connect.component';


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
