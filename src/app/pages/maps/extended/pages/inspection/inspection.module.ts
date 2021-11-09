import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { InspectionRoutingModule } from './inspection-routing.module';
import { InspectionComponent } from './inspection.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [InspectionComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    InspectionRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class InspectionModule { }
