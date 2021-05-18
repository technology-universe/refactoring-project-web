import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TabReportRoutingModule } from './tab-report-routing.module';
// import { CreatStatisticComponent } from './creat-statistic.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
// import { StatisticModule } from '../statistic.module';
import { TranslateModule,  } from '@ngx-translate/core';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { CreatStatisticComponent } from './creat-statistic.component';
import { TabshareModule } from '../tabs/tabshare.module';


@NgModule({
  declarations: [
    CreatStatisticComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    TabshareModule,
    TabReportRoutingModule,
    TranslateModule.forChild(),
    NgxDaterangepickerMd.forRoot()

  ]
})
export class TabReportModule { 

  
}
