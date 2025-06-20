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
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { AccordionModule } from 'primeng/accordion';
import { BadgeModule } from 'primeng/badge';
import { DropdownModule } from 'primeng/dropdown';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { CalendarModule } from 'primeng/calendar';
import { TooltipModule } from 'primeng/tooltip';
import { DividerModule } from 'primeng/divider';
// import { PopupLogComponent } from '../widgets/search-widget/popup-log/popup-log.component';
import { PopupLogRightComponent } from '../widgets/search-widget/popup-log-right/popup-log-right.component';
import { PopupLogLeftComponent } from '../reused/popup-data/popup-log-left/popup-log-left.component';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { PopupLogRightContentComponent } from '../widgets/search-widget/popup-log-right-content/popup-log-right-content.component';
import { FieldsetModule } from 'primeng/fieldset';
import { TagModule } from 'primeng/tag';
import { ChipModule } from 'primeng/chip';
import { ScrollTopModule } from 'primeng/scrolltop';
import { PopupLogLeftContentComponent } from '../reused/popup-data/popup-log-left-content/popup-log-left-content.component';

@NgModule({
  declarations: [
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    ExportResultModalComponent,
    SelectboxTableComponent,
    PopupLogComponent,
    PopupLogRightComponent,
    PopupLogRightContentComponent,
    PopupLogLeftComponent,
    PopupLogLeftContentComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    TimelineModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    RippleModule,
    AccordionModule,
    BadgeModule,
    DropdownModule,
    OverlayPanelModule,
    CalendarModule,
    TooltipModule,
    DividerModule,
    InfiniteScrollModule,
    FieldsetModule,
    TagModule,
    ChipModule,
    ScrollTopModule,
  ],
  exports: [
    SelecboxSingleChoiceComponent,
    SelecboxMultiChoiceComponent,
    ExportResultModalComponent,
    SelectboxTableComponent,
    PopupLogComponent,
    PopupLogRightComponent,
    PopupLogLeftComponent,
  ],
})
export class MapSharedModule {}
