import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';

import { TargetRoutingModule } from './target-routing.module';
import { TargetComponent } from './target.component';
import { PlanTargetCreateComponent } from './plan-target-create/plan-target-create.component';
import { TargetCategoryComponent } from './target-category.component';
import { InputTextModule } from 'primeng/inputtext';

@NgModule({
  declarations: [
    TargetComponent,
    PlanTargetCreateComponent,
    TargetCategoryComponent,
  ],
  imports: [
    CommonModule,
    InputTextModule,

    TargetRoutingModule,
    SharedModule,
    ReusedModule,

    TreeModule,
    TreeTableModule,
  ],
})
export class TargetModule {}
