import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedModule } from "@shared/shared.module";
import { ReusedModule } from "@reused/reused.module";
import { ReportTableComponent } from "./report-table/report-table.component";
import { SelectboxMultiChoiceV1Component } from "./selectbox-multi-choice-v1/selectbox-multi-choice-v1.component";
import { ExportResultModalComponent } from "./export-result-modal/export-result-modal.component";
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { NgxTagsInputModule } from 'ngx-tags-input';
import { SelectboxSingleChoiceComponent } from './selectbox-single-choice/selectbox-single-choice.component';
import { AutoControlComponent } from "./auto-control/auto-control.component";
import { AutoDesignFormComponent } from "./auto-form/auto-design-form.component";
import { CreateInputComponent } from "./create-input/create-input.component";
import { FormReportDynamicComponent } from './form-report-dynamic/form-report-dynamic.component';
import { FormTypeSectionComponent } from './form-report-dynamic/form-type-section/form-type-section.component';
import { TableTypeSectionComponent } from './form-report-dynamic/table-type-section/table-type-section.component';
import { CreateComponent } from "./form-report-dynamic/table-type-section/create/create.component";

@NgModule({
  declarations: [
    ReportTableComponent,
    SelectboxMultiChoiceV1Component,
    ExportResultModalComponent,
    ReportTableComponent,
    CreateInputComponent,
    AutoDesignFormComponent,
    AutoControlComponent,
    SelectboxSingleChoiceComponent,
    FormReportDynamicComponent,
    FormTypeSectionComponent,
    TableTypeSectionComponent,
    CreateComponent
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
    SelectboxMultiChoiceV1Component,
    ExportResultModalComponent,
    CreateInputComponent,
    AutoDesignFormComponent,
    AutoControlComponent,
    SelectboxSingleChoiceComponent,
    FormReportDynamicComponent,
    FormTypeSectionComponent,
    TableTypeSectionComponent,
  ]
})
export class ReportFormReusedModule {}
