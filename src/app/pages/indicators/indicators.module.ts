import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { IndicatorsRoutingModule } from './indicators-routing.module';

import { YearComponent } from './year/year.component';
import { YearCreateModalComponent } from './year/year-create-modal/year-create-modal.component';
import { OriginCreateModalComponent } from './year/origin-create-modal/origin-create-modal.component';

@NgModule({
  declarations: [YearComponent, YearCreateModalComponent, OriginCreateModalComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    IndicatorsRoutingModule
  ]
})
export class IndicatorsModule { }
