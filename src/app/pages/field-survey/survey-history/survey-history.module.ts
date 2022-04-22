import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';
import { SurveyHistoryRoutingModule } from './survey-history-routing.module';
import { LinkTableMngModule } from "./../add-on-modules/link-table-mng/link-table-mng.module";
import { SurveyHistoryComponent } from './survey-history.component';
import { HistoryViewerComponent } from './history-viewer/history-viewer.component';
import { PopupDataComponent } from "../reused/popup-data/popup-data.component";

@NgModule({
  declarations: [
    SurveyHistoryComponent,
    HistoryViewerComponent,
    PopupDataComponent
  ],
  imports: [
    CommonModule,
    SurveyHistoryRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    LinkTableMngModule
  ]
})
export class SurveyHistoryModule { }
