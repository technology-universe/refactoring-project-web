import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ImportExcelComponent } from './import-excel/import-excel.component'
import { ExportResultModalComponent } from './export-result-modal/export-result-modal.component'

@NgModule({
  declarations: [
    ImportExcelComponent,
    ExportResultModalComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
  ], 
  exports: [
    ImportExcelComponent,
    ExportResultModalComponent
  ]
})
export class CategoryReusedModule { }
