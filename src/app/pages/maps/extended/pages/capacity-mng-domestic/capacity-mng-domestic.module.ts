import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CapacityMngDomesticRoutingModule } from './capacity-mng-domestic-routing.module';
import { CapacityMngDomesticComponent } from './capacity-mng-domestic.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
@NgModule({
  declarations: [CapacityMngDomesticComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    CapacityMngDomesticRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class CapacityMngDomesticModule { }
