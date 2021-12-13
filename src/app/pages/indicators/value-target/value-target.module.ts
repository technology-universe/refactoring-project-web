import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { UtilsModule } from '../shared/utils/utils.module';

import { ValueTargetRoutingModule } from './value-target-routing.module';
import { ValueTargetComponent } from './value-target.component';


@NgModule({
  declarations: [ValueTargetComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ValueTargetRoutingModule,

    TreeModule,
    TreeTableModule,

    UtilsModule
  ]
})
export class ValueTargetModule { }
