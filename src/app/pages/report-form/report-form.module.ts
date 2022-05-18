import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportFormRoutingModule } from './report-form-routing.module';
import { SearchBoxDocumentComponent } from './reused/search-box/search-box.component';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { FormatDatePipe, LimitText35 } from './shared/services/format-date.pipe';
import { SelectboxWSearchForDocComponent } from './reused/selectbox-w-search/selectbox-w-search.component';

@NgModule({
  declarations: [ 
    SearchBoxDocumentComponent,
    FormatDatePipe,
    LimitText35,
    SelectboxWSearchForDocComponent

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
    SearchBoxDocumentComponent,
    FormatDatePipe,
    LimitText35,
  ]
})
export class ReportFormModule { }
