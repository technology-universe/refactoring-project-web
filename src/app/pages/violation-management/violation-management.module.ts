import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ViolationManagementRoutingModule } from './violation-management-routing.module';
import { NgbDateParserFormatter } from '@ng-bootstrap/ng-bootstrap';
import { NgbDateCustomParserFormatter } from '../statistic/data/main/main.component';
import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { NgxGraphModule } from '@swimlane/ngx-graph';


@NgModule({
  declarations: [
  ],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    NgxChartsModule,
    NgxGraphModule,
    ViolationManagementRoutingModule
  ],
  exports: [
  ]
})
export class ViolationManagementModule { }
