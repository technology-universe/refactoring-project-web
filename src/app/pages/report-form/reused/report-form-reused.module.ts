import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportTableComponent } from './report-table/report-table.component';
import { DetailReportComponent } from './detail-report/detail-report.component';

@NgModule({
  declarations: [
    ReportTableComponent, DetailReportComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
  ],
  exports: [
    ReportTableComponent,
    DetailReportComponent
  ]
})
export class ReportFormReusedModule { }
