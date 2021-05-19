import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { StatisticComponent } from './statistic.component';
import { TabReportExampleRoutingModule } from './tab-report-example-routing.module';
import { TranslateModule } from '@ngx-translate/core';
import { TabshareModule } from '../tabs/tabshare.module';
import { ListboxModule } from 'primeng/listbox';




@NgModule({
  declarations: [
    StatisticComponent, 
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    TabshareModule,
    TabReportExampleRoutingModule,
    ListboxModule,
    TranslateModule.forChild(),
  ]
})
export class TabReportExampleModule { }
