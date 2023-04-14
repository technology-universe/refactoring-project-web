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
import { DetailComponent } from './confirmation-detail/detail/detail.component';
import { TableModule } from 'primeng/table';
import { UpdateComponent } from './confirmation-detail/update/update.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [MainComponent, ConfirmationDetailComponent, DetailComponent, UpdateComponent],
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
    TableModule,
    AutoFormModule
  ]
})
export class ConfirmationModule { }
