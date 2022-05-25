import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { ReportTableComponent } from "./report-table/report-table.component";
import { DetailReportComponent } from "./detail-report/detail-report.component";
import { EnterpriseModalComponent } from "./enterprise-modal/enterprise-modal.component";
import { SelectboxMultiChoiceV1Component } from "./selectbox-multi-choice-v1/selectbox-multi-choice-v1.component";

@NgModule({
  declarations: [
    ReportTableComponent,
    DetailReportComponent,
    EnterpriseModalComponent,
    SelectboxMultiChoiceV1Component,
  ],
  imports: [CommonModule, SharedModule, ReusedModule],
  exports: [
    ReportTableComponent,
    DetailReportComponent,
    EnterpriseModalComponent,
    SelectboxMultiChoiceV1Component,
  ],
})
export class ReportFormReusedModule {}
