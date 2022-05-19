import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { PublicationRoutingModule } from './publication-routing.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { PublicationComponent } from './publication.component';
import { UpdateComponent } from './update/update.component';
import { DetailComponent } from './detail/detail.component';
import { GraphComponent } from './detail/graph/graph.component';
import { CriteriaDetailComponent } from './criteria-detail/criteria-detail.component';
import { TreeTableModule } from 'primeng/treetable';

@NgModule({
  declarations: [PublicationComponent, UpdateComponent, DetailComponent, GraphComponent, CriteriaDetailComponent],
  imports: [
    CommonModule,
    PublicationRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule
  ]
})
export class PublicationModule { }
