import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SelecboxSingleChoiceComponent } from './components/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './components/selecbox-multi-choice/selecbox-multi-choice.component';
import { ExportResultModalComponent } from './components/export-result-modal/export-result-modal.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

@NgModule({
  declarations: [
    SelecboxSingleChoiceComponent, 
    SelecboxMultiChoiceComponent, 
    ExportResultModalComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
  ], 
  exports: [
    SelecboxSingleChoiceComponent, 
    SelecboxMultiChoiceComponent, 
    ExportResultModalComponent
  ]
})
export class MapSharedModule { }
