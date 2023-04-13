import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportFormRoutingModule } from './report-form-routing.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    NgxChartsModule,
    NgxGraphModule,
    ReportFormRoutingModule,
  ],
  exports: []
})
export class ReportFormModule { }
