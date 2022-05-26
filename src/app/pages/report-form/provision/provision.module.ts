import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ProvisionRoutingModule } from './provision-routing.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { ProvisionComponent } from './provision.component';
import { UpdateComponent } from './update/update.component';
import { DetailComponent } from './detail/detail.component';
import { GraphComponent } from './detail/graph/graph.component';
import { CriteriaDetailComponent } from './criteria-detail/criteria-detail.component';
import { TreeTableModule } from 'primeng/treetable';
import { ReportFormReusedModule } from '../reused/report-form-reused.module';
import { ProvideReportComponent } from './provide-report/provide-report.component';
import { ExtendedFormComponent } from './provide-report/extended-form/extended-form.component';

@NgModule({
    declarations: [ExtendedFormComponent,ProvisionComponent, UpdateComponent, DetailComponent, GraphComponent, CriteriaDetailComponent, ProvideReportComponent, ExtendedFormComponent],
    imports: [
        CommonModule,
        ProvisionRoutingModule,
        SharedModule,
        ReusedModule,
        NgxGraphModule,
        NgxChartsModule,
        TreeTableModule,
        ReportFormReusedModule,

    ]
})
export class ProvisionModule { }
