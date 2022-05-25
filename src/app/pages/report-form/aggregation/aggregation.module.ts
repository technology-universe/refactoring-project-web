import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { AggregationRoutingModule } from "./aggregation-routing.module";
import { NgxGraphModule } from "@swimlane/ngx-graph";
import { NgxChartsModule } from "@swimlane/ngx-charts";

import { AggregationComponent } from "./aggregation.component";
import { UpdateComponent } from "./update/update.component";
import { DetailComponent } from "./detail/detail.component";
import { GraphComponent } from "./detail/graph/graph.component";
import { CriteriaDetailComponent } from "./criteria-detail/criteria-detail.component";
import { TreeTableModule } from "primeng/treetable";
import { ReportFormReusedModule } from "../reused/report-form-reused.module";

@NgModule({
  declarations: [
    AggregationComponent,
    UpdateComponent,
    DetailComponent,
    GraphComponent,
    CriteriaDetailComponent,
  ],
  imports: [
    CommonModule,
    AggregationRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule,
    ReportFormReusedModule,
  ],
})
export class AggregationModule {}
