import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ManagementRoutingModule } from './management-routing.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';

import { ManagementComponent } from './management.component';
import { TreeTableModule } from 'primeng/treetable';
import { ReportFormReusedModule } from '../reused/report-form-reused.module';
import { FormReportDesignComponent } from './form-report-design/form-report-design.component';
import { FormReportLoadComponent } from './form-report-load/form-report-load.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [
    ManagementComponent,
    FormReportDesignComponent,
    FormReportLoadComponent,
    CreateComponent,
    DetailComponent,
  ],
  imports: [
    CommonModule,
    ManagementRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule,
    ReportFormReusedModule,
    AutoFormModule,
  ],
})
export class ManagementModule {}
