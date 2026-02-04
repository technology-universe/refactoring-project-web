import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ImportExcelComponent } from './import-excel/import-excel.component'
import { ExportResultModalComponent } from './export-result-modal/export-result-modal.component'
import { SelectboxMultiChoiceFieldComponent } from './selectbox-multi-choice-field/selectbox-multi-choice-field.component';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    ImportExcelComponent,
    ExportResultModalComponent,
    SelectboxMultiChoiceFieldComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    RouterModule
  ], 
  exports: [
    ImportExcelComponent,
    ExportResultModalComponent,
    SelectboxMultiChoiceFieldComponent
  ]
})
export class CategoryReusedModule { }
