import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { AggregationRoutingModule } from "./aggregation-routing.module";
import { NgxGraphModule } from "@swimlane/ngx-graph";
import { NgxChartsModule } from "@swimlane/ngx-charts";

<<<<<<< HEAD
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
=======
import { AggregationComponent } from './aggregation.component';
import { UpdateComponent } from './update/update.component';
import { DetailComponent } from './detail/detail.component';
import { GraphComponent } from './detail/graph/graph.component';
import { CriteriaDetailComponent } from './criteria-detail/criteria-detail.component';
import { TreeTableModule } from 'primeng/treetable';
import { MainComponent } from './main/main.component';
import { SampleDetailComponent } from './sample-detail/sample-detail.component';
import { SampleSaveModalComponent } from './sample-save-modal/sample-save-modal.component';
import { ViewSampleComponent } from './view-sample/view-sample.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { ReportService } from '../shared/services/report.service';

@NgModule({
  declarations: [AggregationComponent, UpdateComponent, DetailComponent, GraphComponent, CriteriaDetailComponent, MainComponent, SampleDetailComponent, SampleSaveModalComponent, ViewSampleComponent],
>>>>>>> feature/zoning-management-5
  imports: [
    CommonModule,
    AggregationRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule,
<<<<<<< HEAD
    ReportFormReusedModule,
  ],
=======
    NgxDocViewerModule
  ],
  providers: [
    ReportService
  ]
>>>>>>> feature/zoning-management-5
})
export class AggregationModule {}
