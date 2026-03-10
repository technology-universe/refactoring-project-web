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
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { CalendarModule } from 'primeng/calendar';
import { BadgeModule } from 'primeng/badge';
import { DropdownModule } from 'primeng/dropdown';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { TagModule } from 'primeng/tag';
import { MessagesModule } from 'primeng/messages';
import { FormioModule } from '@formio/angular';
import { FormIOComponent } from './create/formio/formio.component';
import { TabViewModule } from 'primeng/tabview';
import { DialogModule } from 'primeng/dialog';
import { EnterpriseComponent } from './create/enterprise/enterprise.component';
import { FileUploadModule } from 'primeng/fileupload';
import { MenuModule } from 'primeng/menu';
import { SummaryComponent } from './create/summary/summary.component';
import { MonacoEditorModule } from 'ngx-monaco-editor';
import { FormIOCompareComponent } from './create/formio/formio-compare/formio-compare.component';
import { FormIOImportComponent } from './create/formio/formio-import/formio-import.component';

@NgModule({
  declarations: [
    ManagementComponent,
    CreateComponent,
    FormIOComponent,
    FormIOCompareComponent,
    FormIOImportComponent,
    EnterpriseComponent,
    SummaryComponent,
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
    TableModule,
    ButtonModule,
    RippleModule,
    TooltipModule,
    InputTextModule,
    InputTextareaModule,
    CalendarModule,
    BadgeModule,
    DropdownModule,
    ConfirmPopupModule,
    TagModule,
    MessagesModule,
    TabViewModule,
    DialogModule,
    MenuModule,
    FormioModule,
    FileUploadModule,
    MonacoEditorModule,
  ],
})
export class ManagementModule {}
