import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { TargetRoutingModule } from './target-routing.module';
import { TargetComponent } from './target.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [TargetComponent, CreateComponent],
  imports: [
    CommonModule,

    TargetRoutingModule,
    SharedModule,
    ReusedModule,

    TreeModule,
    TreeTableModule
  ]
})
export class TargetModule { }
