import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ProcessManagementRoutingModule } from './process-management-routing.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { ProcessManagementComponent } from './process-management.component';
import { UpdateComponent } from './update/update.component';
import { DetailComponent } from './detail/detail.component';
import { GraphComponent } from './detail/graph/graph.component';

@NgModule({
  declarations: [ProcessManagementComponent, UpdateComponent, DetailComponent, GraphComponent],
  imports: [
    CommonModule,
    ProcessManagementRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule
  ]
})
export class ProcessManagementModule { }
