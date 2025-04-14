import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { SysParamRoutingModule } from './sys-param-routing.module';

import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { ReportService } from '@app/pages/statistic/shared/services/report.service';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    SysParamRoutingModule,
    TranslateModule.forChild(),
  ],
  exports: [],
  providers: [DatePipe, ReportService],
})
export class SysParamModule {}
