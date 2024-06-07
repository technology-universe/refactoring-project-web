import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';

import { TargetRoutingModule } from './target-routing.module';
import { TargetComponent } from './target.component';
import { PlanTargetCreateComponent } from './plan-target-create/plan-target-create.component';
import { ParentTargetCreateComponent } from './parent-target-create/parent-target-create.component';

@NgModule({
  declarations: [
    TargetComponent,
    PlanTargetCreateComponent,
    ParentTargetCreateComponent,
  ],
  imports: [
    CommonModule,
    TargetRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule,
  ],
})
export class TargetModule {}
