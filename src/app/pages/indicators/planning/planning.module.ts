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
/* import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service'; */

import { AddDataComponent } from './add-data/add-data.component';
import { TargetCreateModalComponent } from './target-create-modal/target-create-modal.component';
import { PlanningTimeComponent } from './planning-time/planning-time.component';
import { Report1Component } from './view-report/report1/report1.component';
import { Report2Component } from './view-report/report2/report2.component';
import { Report3Component } from './view-report/report3/report3.component';
import { PlanningSelectModalComponent } from './planning-select-modal/planning-select-modal.component';
import { Report1FullComponent } from './view-report/report1/report1-full.component';
import { Report2FullComponent } from './view-report/report2/report2-full.component';
import { Report3FullComponent } from './view-report/report3/report3-full.component';

import { OnlyNumber } from '../shared/utils/only-number.directive';

@NgModule({
  declarations: [PlanningComponent,
    CreateComponent,
    AddDataComponent,
    TargetCreateModalComponent,
    PlanningTimeComponent,
    Report1Component,
    Report2Component,
    Report3Component,
    PlanningSelectModalComponent,
    Report1FullComponent,
    Report2FullComponent,
    Report3FullComponent,
    OnlyNumber
  ],
  imports: [
    CommonModule,
    PlanningRoutingModule,
    SharedModule,
    ReusedModule,

    TreeModule,
    TreeTableModule,
/*     TreeService,
    TreeNodeItem */
  ]
})
export class PlanningModule { }
