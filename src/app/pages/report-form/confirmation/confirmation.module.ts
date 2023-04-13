import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { NgxGraphModule } from "@swimlane/ngx-graph";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import { TreeTableModule } from 'primeng/treetable';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { ReportFormReusedModule } from "../reused/report-form-reused.module";
import { TranslateModule } from '@ngx-translate/core';
import { ConfirmationRoutingModule } from './confirmation-routing.module';
import { MainComponent } from './main/main.component';
import { ConfirmationDetailComponent } from './confirmation-detail/confirmation-detail.component';
import { CreateComponent } from './confirmation-detail/create/create.component';
import { TableModule } from 'primeng/table';

@NgModule({
  declarations: [MainComponent, ConfirmationDetailComponent, CreateComponent],
  imports: [
    CommonModule,
    ConfirmationRoutingModule,
    CommonModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule,
    NgxDocViewerModule,
    ReportFormReusedModule,
    TranslateModule,
    TableModule
  ]
})
export class ConfirmationModule { }
