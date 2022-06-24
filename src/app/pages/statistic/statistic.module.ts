import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { StatisticRoutingModule } from './statistic-routing.module';

import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';

import { ReportService } from './shared/services/report.service';
import { TabsCountComponent } from './tabs/tabs-count/tabs-count.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    StatisticRoutingModule,
    TranslateModule.forChild(),
  ],
  exports: [],
  providers :[
    ReportService,
    DatePipe
  ]
})
export class StatisticModule { }

