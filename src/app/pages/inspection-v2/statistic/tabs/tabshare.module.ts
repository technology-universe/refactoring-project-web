import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { ChartsModule } from 'ng2-charts';
import { TabsChartComponent } from './tabs-chart/tabs-chart.component';
import { TabsCountComponent } from './tabs-count/tabs-count.component';
import { TabsRecordComponent } from './tabs-record/tabs-record.component';
import { TabsChartInspectionComponent } from './tabs-chart-inspection/tabs-chart-inspection.component';
import { TabsCountInspectionComponent } from './tabs-count-inspection/tabs-count-inspection.component';
import { TabsRecordInspectionComponent } from './tabs-record-inspection/tabs-record-inspection.component';

@NgModule({
  declarations: [
    TabsChartComponent,
    TabsRecordComponent,
    TabsCountComponent,
    TabsChartInspectionComponent,
    TabsCountInspectionComponent,
    TabsRecordInspectionComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ChartsModule,
    TranslateModule.forChild(),
  ],
  exports: [
    TabsChartComponent,
    TabsRecordComponent,
    TabsCountComponent,
    TabsChartInspectionComponent,
    TabsCountInspectionComponent,
    TabsRecordInspectionComponent,
  ],
})
export class TabshareModule {}
