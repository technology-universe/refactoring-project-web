import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportFormRoutingModule } from './report-form-routing.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { FormatDatePipe, LimitText35 } from './shared/services/format-date.pipe';

@NgModule({
  declarations: [ 
    FormatDatePipe,
    LimitText35,
  ],
  imports: [
    CommonModule,
    ReportFormRoutingModule,
    SharedModule,
    ReusedModule,
    NgxChartsModule,
    NgxGraphModule,
  ],
  exports: [
    FormatDatePipe,
    LimitText35,
  ]
})
export class ReportFormModule { }
