import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PlanRoutingModule } from './plan-routing.module';
import { PlanComponent } from './plan.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { ExtendedModule } from '@app/pages/maps/extended/extended.module';
import { FilterModalComponent } from './filter-modal/filter-modal.component';

@NgModule({
  declarations: [PlanComponent, DetailComponent, CreateComponent, FilterModalComponent],
  imports: [
    CommonModule,
    PlanRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule
  ]
})
export class PlanModule { }
