import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReportingRoutingModule } from './reporting-routing.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { ReportingComponent } from './reporting.component';
import { TreeTableModule } from 'primeng/treetable';
import { ReportFormReusedModule } from '../reused/report-form-reused.module';
import { ReportFormModule } from '../report-form.module';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { BadgeModule } from 'primeng/badge';
import { FormioModule } from '@formio/angular';
import { InputComponent } from './input/input.component';
import { TabViewModule } from 'primeng/tabview';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';

@NgModule({
  declarations: [ReportingComponent, InputComponent],
  imports: [
    CommonModule,
    ReportingRoutingModule,
    SharedModule,
    ReusedModule,
    NgxGraphModule,
    NgxChartsModule,
    TreeTableModule,
    TableModule,
    ReportFormReusedModule,
    ReportFormModule,
    ButtonModule,
    RippleModule,
    TooltipModule,
    InputTextModule,
    BadgeModule,
    TabViewModule,
    DropdownModule,
    CalendarModule,
    FormioModule,
  ],
})
export class ReportingModule {}
