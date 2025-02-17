import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MajorHandlingRoutingModule } from './major-handling-routing.module';
import { MajorHandlingComponent } from './major-handling.component';
import { ProcessStepperComponent } from './reused/process-stepper/process-stepper.component';
import { DocsStatusComponent } from './reused/docs-status/docs-status.component';
import { StatusDocIdComponent } from './reused/status-doc-id/status-doc.component';
import { GraphDocComponent } from './reused/graph-doc/graph-doc.component';
import { SearchBoxDocumentComponent } from './reused/search-box/search-box.component';
import { StatusDocumentComponent } from './reused/status-document/status-document.component';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import {
  FormatDatePipe,
  LimitText35,
} from './shared/services/format-date.pipe';
import { ModalAssignComponent } from './reused/modal-assign/modal-assign.component';
import { TableBusinessProcessComponent } from './reused/table-business-process/table-business-process.component';
import { SelectboxWSearchForDocComponent } from './reused/selectbox-w-search/selectbox-w-search.component';
import { SelectboxWSearchFilterComponent } from './reused/selectbox-w-search-filter/selectbox-w-search-filter.component';

@NgModule({
  declarations: [
    MajorHandlingComponent,
    ProcessStepperComponent,
    DocsStatusComponent,
    StatusDocIdComponent,
    GraphDocComponent,
    SearchBoxDocumentComponent,
    StatusDocumentComponent,
    FormatDatePipe,
    ModalAssignComponent,
    TableBusinessProcessComponent,
    LimitText35,
    SelectboxWSearchForDocComponent,
    SelectboxWSearchFilterComponent,
  ],
  imports: [
    CommonModule,
    MajorHandlingRoutingModule,
    SharedModule,
    ReusedModule,
    NgxChartsModule,
    NgxGraphModule,
  ],
  exports: [
    ProcessStepperComponent,
    DocsStatusComponent,
    StatusDocIdComponent,
    GraphDocComponent,
    SearchBoxDocumentComponent,
    StatusDocumentComponent,
    FormatDatePipe,
    LimitText35,
    ModalAssignComponent,
    TableBusinessProcessComponent,
  ],
})
export class MajorHandlingModule {}
