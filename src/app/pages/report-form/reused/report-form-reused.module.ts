import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportTableComponent } from './report-table/report-table.component';

@NgModule({
  declarations: [ 
    ReportTableComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
  ],
  exports: [
    ReportTableComponent
  ]
})
export class ReportFormReusedModule { }
