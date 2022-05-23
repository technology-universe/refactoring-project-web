import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { ManagementRoutingModule } from "./management-routing.module";
import { NgxGraphModule } from "@swimlane/ngx-graph";
import { NgxChartsModule } from "@swimlane/ngx-charts";

import { ManagementComponent } from "./management.component";
import { TreeTableModule } from "primeng/treetable";
import { ReportFormReusedModule } from "../reused/report-form-reused.module";

@NgModule({
  declarations: [
    ManagementComponent,
  ],
  imports: [
    CommonModule,
    ManagementRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule,
    ReportFormReusedModule,
  ],
})
export class ManagementModule {}
