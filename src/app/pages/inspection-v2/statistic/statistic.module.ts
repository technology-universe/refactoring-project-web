import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { MainComponent, NgbDateCustomParserFormatter } from './main/main.component';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { ReportDetailComponent } from './report-detail/report-detail.component';
import { ReportSaveModalComponent } from './report-save-modal/report-save-modal.component';
import { ListComponent } from './list/list.component';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { TabshareModule } from './tabs/tabshare.module';
import { StatisticRoutingModule } from './statistic-routing.module';
import { ReportDetailInspectionComponent } from './report-detail-inspection/report-detail-inspection.component';

@NgModule({
  declarations: [
    MainComponent, 
    ReportDetailComponent, 
    ReportSaveModalComponent, 
    ListComponent, ReportDetailInspectionComponent,
],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    StatisticRoutingModule,
    NgxDaterangepickerMd.forRoot(),
    TabshareModule,
  ],
  providers: [
    {provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter}
   ]
})
export class StatisticModule { }
