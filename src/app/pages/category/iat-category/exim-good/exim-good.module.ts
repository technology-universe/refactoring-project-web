import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExImGoodRoutingModule } from './exim-good-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { CreateComponent } from './create/create.component';
import { MainComponent } from './main/main.component';

@NgModule({
  declarations: [CreateComponent, MainComponent],
  imports: [
    CommonModule,
    ExImGoodRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule
  ]
})
export class ExImGoodModule { }
