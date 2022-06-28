import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsChartComponent } from './tabs-chart/tabs-chart.component';
import { TabsCountComponent } from './tabs-count/tabs-count.component';
import { TabsRecordComponent } from './tabs-record/tabs-record.component';



@NgModule({
  declarations: [TabsChartComponent, TabsCountComponent, TabsRecordComponent],
  imports: [
    CommonModule
  ]
})
export class TabshareModule { }
