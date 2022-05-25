import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { ReportTableComponent } from "./report-table/report-table.component";
import { DetailReportComponent } from "./detail-report/detail-report.component";
import { EnterpriseModalComponent } from "./enterprise-modal/enterprise-modal.component";
import { SelectboxMultiChoiceTableComponent } from "./selectbox-multi-choice-table/selectbox-multi-choice-table.component";

@NgModule({
  declarations: [
    ReportTableComponent,
    DetailReportComponent,
    EnterpriseModalComponent,
    SelectboxMultiChoiceTableComponent,
  ],
  imports: [CommonModule, SharedModule, ReusedModule],
  exports: [
    ReportTableComponent,
    DetailReportComponent,
    EnterpriseModalComponent,
    SelectboxMultiChoiceTableComponent,
  ],
})
export class ReportFormReusedModule {}
