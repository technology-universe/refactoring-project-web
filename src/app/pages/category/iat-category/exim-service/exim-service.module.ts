import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExImServiceRoutingModule } from './exim-service-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { HideComponent } from './hide/hide.component';
import { DropdownModule } from 'primeng/dropdown';

@NgModule({
  declarations: [MainComponent, CreateComponent, HideComponent],
  imports: [
    CommonModule,
    ExImServiceRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule,
    DropdownModule,
  ],
})
export class ExImServiceModule {}
