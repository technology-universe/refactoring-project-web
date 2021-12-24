import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PlanRoutingModule } from './plan-routing.module';
import { PlanComponent } from './plan.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

@NgModule({
  declarations: [PlanComponent],
  imports: [
    CommonModule,
    PlanRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class PlanModule { }
