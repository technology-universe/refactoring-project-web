import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SelecboxSingleChoiceComponent } from './components/selecbox-single-choice/selecbox-single-choice.component';
import { SelecboxMultiChoiceComponent } from './components/selecbox-multi-choice/selecbox-multi-choice.component';
import { ExportResultModalComponent } from './components/export-result-modal/export-result-modal.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SelectboxTableComponent } from './components/selectbox-table/selectbox-table.component';
import { PopupLogComponent } from './components/popup-log/popup-log.component';
import { TimelineModule } from 'primeng/timeline';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { AccordionModule } from 'primeng/accordion';
import { BadgeModule } from 'primeng/badge';

@NgModule({
  declarations: [
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    ExportResultModalComponent,
    SelectboxTableComponent,
    PopupLogComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    TimelineModule,
    CardModule,
    ButtonModule,
    AccordionModule,
    BadgeModule,
  ],
  exports: [
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    ExportResultModalComponent,
    SelectboxTableComponent,
    PopupLogComponent,
  ],
})
export class MapSharedModule {}
