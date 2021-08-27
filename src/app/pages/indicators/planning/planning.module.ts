import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { PlanningRoutingModule } from './planning-routing.module';
import { PlanningComponent } from './planning.component';
import { CreateComponent } from './create/create.component';

import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { AddDataComponent } from './add-data/add-data.component';
import { TargetCreateModalComponent } from './target-create-modal/target-create-modal.component';
import { PlanningTimeComponent } from './planning-time/planning-time.component';
import { ViewReportComponent } from './view-report/view-report.component';
import { Report1Component } from './view-report/report1/report1.component';
import { Report2Component } from './view-report/report2/report2.component';
import { Report3Component } from './view-report/report3/report3.component';
import { PlanningSelectModalComponent } from './planning-select-modal/planning-select-modal.component';

@NgModule({
  declarations: [PlanningComponent, CreateComponent, AddDataComponent, TargetCreateModalComponent, PlanningTimeComponent, ViewReportComponent, Report1Component, Report2Component, Report3Component, PlanningSelectModalComponent],
  imports: [
    CommonModule,
    PlanningRoutingModule,
    SharedModule,
    ReusedModule,

    TreeModule,
    TreeTableModule
  ]
})
export class PlanningModule { }
