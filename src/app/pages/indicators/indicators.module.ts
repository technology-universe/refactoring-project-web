import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { IndicatorsRoutingModule } from './indicators-routing.module';

import { YearComponent } from './year/year.component';
import { YearCreateModalComponent } from './year/year-create-modal/year-create-modal.component';
import { OriginCreateModalComponent } from './year/origin-create-modal/origin-create-modal.component';
import { IconComponent } from './icon/icon.component';
import { IconCreateModalComponent } from './icon/icon-create-modal/icon-create-modal.component';
import { IconSelectModalComponent } from './icon/icon-select-modal/icon-select-modal.component';

@NgModule({
  declarations: [
    YearComponent,
    YearCreateModalComponent,
    OriginCreateModalComponent,
    IconComponent,
    IconCreateModalComponent,
    IconSelectModalComponent,
  ],
  imports: [CommonModule, SharedModule, ReusedModule, IndicatorsRoutingModule],
})
export class IndicatorsModule {}
