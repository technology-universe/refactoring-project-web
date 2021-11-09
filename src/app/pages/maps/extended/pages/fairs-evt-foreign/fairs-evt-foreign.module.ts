import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FairsEvtForeignRoutingModule } from './fairs-evt-foreign-routing.module';
import { FairsEvtForeignComponent } from './fairs-evt-foreign.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [FairsEvtForeignComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    FairsEvtForeignRoutingModule
  ]
})
export class FairsEvtForeignModule { }
