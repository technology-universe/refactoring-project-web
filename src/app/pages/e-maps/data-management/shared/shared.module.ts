import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExportResultModalComponent } from './components/export-result-modal/export-result-modal.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SelectboxTableComponent } from './components/selectbox-table/selectbox-table.component';

@NgModule({
  declarations: [
    ExportResultModalComponent,
    SelectboxTableComponent,
  ],
  imports: [CommonModule, SharedModule, ReusedModule],
  exports: [
    ExportResultModalComponent,
    SelectboxTableComponent,
  ],
})
export class EMapSharedModule {}
