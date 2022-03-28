import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@reused/auto-form/auto-form.module';
import { SurveyHistoryRoutingModule } from './survey-history-routing.module';
import { SurveyHistoryComponent } from './survey-history.component';
import { HistoryViewerComponent } from './history-viewer/history-viewer.component';

@NgModule({
  declarations: [SurveyHistoryComponent, HistoryViewerComponent],
  imports: [
    CommonModule,
    SurveyHistoryRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class SurveyHistoryModule { }
