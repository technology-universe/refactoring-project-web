import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { PublicationRoutingModule } from "./publication-routing.module";
import { NgxGraphModule } from "@swimlane/ngx-graph";
import { NgxChartsModule } from "@swimlane/ngx-charts";

import { PublicationComponent } from "./publication.component";
import { TreeTableModule } from "primeng/treetable";
import { ReportFormReusedModule } from "../reused/report-form-reused.module";
import { PublicReportFormComponent } from "./public-report-form/public-report-form.component";
import { AutoFormModule } from "@app/reused/auto-form/auto-form.module";
import { NgxTagsInputModule } from "ngx-tags-input";
// import { TagInputModule } from "ngx-chips";

@NgModule({
  declarations: [
    PublicationComponent,
    PublicReportFormComponent,
  ],
  imports: [
    CommonModule,
    PublicationRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule,
    ReportFormReusedModule,
    AutoFormModule,
    NgxTagsInputModule,
    // TagInputModule
  ],
})
export class PublicationModule {}
