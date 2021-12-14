import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { PlanningForecastRoutingModule } from './planning-forecast-routing.module';
import { PlanningForecastComponent } from './planning-forecast.component';
import { CreateComponent } from './create/create.component';
import { PlanningForecastModalComponent } from './planning-forecast-modal/planning-forecast-modal.component';


@NgModule({
  declarations: [PlanningForecastComponent, CreateComponent, PlanningForecastModalComponent],
  imports: [
    CommonModule,
    PlanningForecastRoutingModule,
    SharedModule,
    ReusedModule,

    TreeModule,
    TreeTableModule
  ]
})
export class PlanningForecastModule { }
