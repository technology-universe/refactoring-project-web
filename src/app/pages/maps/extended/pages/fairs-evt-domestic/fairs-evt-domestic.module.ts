import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FairsEvtDomesticRoutingModule } from './fairs-evt-domestic-routing.module';
import { FairsEvtDomesticComponent } from './fairs-evt-domestic.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [FairsEvtDomesticComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    FairsEvtDomesticRoutingModule
  ]
})
export class FairsEvtDomesticModule { }
