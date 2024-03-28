import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { ProvisionRoutingModule } from "./provision-routing.module";
import { NgxGraphModule } from "@swimlane/ngx-graph";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import { ProvisionComponent } from "./provision.component";
import { TreeTableModule } from "primeng/treetable";
import { ReportFormReusedModule } from "../reused/report-form-reused.module";
import { ProvideReportComponent } from "./provide-report/provide-report.component";
import { ExtendedFormComponent } from "./provide-report/extended-form/extended-form.component";
import { ReportFormModule } from '../report-form.module';

@NgModule({
    declarations: [
        ExtendedFormComponent,
        ProvisionComponent,
        ProvideReportComponent,
        ExtendedFormComponent,
    ],
    imports: [
        CommonModule,
        ProvisionRoutingModule,
        SharedModule,
        ReusedModule,
        NgxGraphModule,
        NgxChartsModule,
        TreeTableModule,
        ReportFormReusedModule,
        ReportFormModule
    ],
})
export class ProvisionModule {}
