import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StatisticRoutingModule } from './statistic-routing.module';
import { StatisticComponent } from './statistic/statistic.component';
import { CreatStatisticComponent } from './creat-statistic/creat-statistic.component';
import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { TabsChartComponent } from './tabs/tabs-chart/tabs-chart.component';
import { TabsRecordComponent } from './tabs/tabs-record/tabs-record.component';
import { TabsCountComponent } from './tabs/tabs-count/tabs-count.component';
import { TabsShareComponent } from './tabs/tabs-share.component';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';

@NgModule({
  declarations: [StatisticComponent, CreatStatisticComponent, TabsShareComponent, TabsChartComponent, TabsRecordComponent, TabsCountComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    StatisticRoutingModule,
    TranslateModule.forChild(),
    NgxDaterangepickerMd.forRoot()
  ]
})
export class StatisticModule { }
