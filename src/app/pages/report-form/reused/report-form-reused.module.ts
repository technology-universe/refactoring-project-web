import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportTableComponent } from './report-table/report-table.component';
import { DetailReportComponent } from './detail-report/detail-report.component';
import { CreateInputComponent } from './create-input/create-input.component';
import { AutoDesignFormComponent } from './auto-form/auto-design-form.component';
import { AutoControlComponent } from './auto-control/auto-control.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { NgxTagsInputModule } from 'ngx-tags-input';

@NgModule({
  declarations: [
    ReportTableComponent, 
    DetailReportComponent,
    CreateInputComponent,
    AutoDesignFormComponent,
    AutoControlComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    NgxTagsInputModule
  ],
  exports: [
    ReportTableComponent,
    DetailReportComponent,
    CreateInputComponent,
    AutoDesignFormComponent,
    AutoControlComponent,
  ]
})
export class ReportFormReusedModule { }
