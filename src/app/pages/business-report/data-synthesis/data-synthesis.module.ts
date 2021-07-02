import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { DataSynthesisRoutingModule } from './data-synthesis-routing.module';
import { DataSynthesisComponent } from './data-synthesis.component';


@NgModule({
  declarations: [DataSynthesisComponent],
  imports: [
    CommonModule,
    DataSynthesisRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class DataSynthesisModule { }
