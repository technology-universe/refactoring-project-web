import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UnitRoutingModule } from './unit-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    UnitRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule
  ]
})
export class UnitModule { }
