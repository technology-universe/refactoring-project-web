import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CapacityMngDomesticRoutingModule } from './capacity-mng-domestic-routing.module';
import { CapacityMngDomesticComponent } from './capacity-mng-domestic.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [CapacityMngDomesticComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    CapacityMngDomesticRoutingModule
  ]
})
export class CapacityMngDomesticModule { }
