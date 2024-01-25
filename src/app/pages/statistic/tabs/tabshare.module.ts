import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsChartComponent } from './tabs-chart/tabs-chart.component';
import { TabsRecordComponent } from './tabs-record/tabs-record.component';
import { TabsCountComponent } from './tabs-count/tabs-count.component';
import { TranslateModule } from '@ngx-translate/core';
import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { TabsRecordDynamicComponent } from './tabs-record-dynamic/tabs-record-dynamic.component';

@NgModule({
  declarations: [
    TabsChartComponent,
    TabsRecordComponent,
    TabsCountComponent,
    TabsRecordDynamicComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    TranslateModule.forChild(),
  ],
  exports: [
    TabsChartComponent,
    TabsRecordComponent,
    TabsCountComponent,
    TabsRecordDynamicComponent,
  ],
})
export class TabshareModule {}
