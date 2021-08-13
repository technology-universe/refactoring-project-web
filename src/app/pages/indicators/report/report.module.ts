import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportRoutingModule } from './report-routing.module';
import { ReportComponent } from './report.component';

import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { ViewDataComponent } from './view-data/view-data.component';

@NgModule({
  declarations: [ReportComponent, ViewDataComponent],
  imports: [
    CommonModule,
    ReportRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ReportModule { }
