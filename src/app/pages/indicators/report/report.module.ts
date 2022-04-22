import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { ReportComponent } from './report.component';
import { ReportRoutingModule } from './report-routing.module';

import { OnlyNumber } from '../shared/utils/only-number.directive';

@NgModule({
  declarations: [ReportComponent],
  imports: [
    CommonModule,
    ReportRoutingModule,
    SharedModule,
    ReusedModule,

    TreeModule,
    TreeTableModule
  ]
})
export class ReportModule { }
