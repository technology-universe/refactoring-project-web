import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CapacityMngForeignRoutingModule } from './capacity-mng-foreign-routing.module';
import { CapacityMngForeignComponent } from './capacity-mng-foreign.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [CapacityMngForeignComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    CapacityMngForeignRoutingModule
  ]
})
export class CapacityMngForeignModule { }
