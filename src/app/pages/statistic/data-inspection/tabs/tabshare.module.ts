import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsChartComponent } from './../tabs/tabs-chart/tabs-chart.component';
import { TabsRecordComponent } from './../tabs/tabs-record/tabs-record.component';
import { TabsCountComponent } from './../tabs/tabs-count/tabs-count.component';
import { TranslateModule } from '@ngx-translate/core';
import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { ChartsModule } from 'ng2-charts';

@NgModule({
  declarations: [  
    TabsChartComponent, 
    TabsRecordComponent, 
    TabsCountComponent,
   ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ChartsModule,
    TranslateModule.forChild(),
  ],
  exports:[
    TabsChartComponent, 
    TabsRecordComponent, 
    TabsCountComponent,
  ]
})
export class TabshareModule { }
