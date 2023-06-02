import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ExtendedModule } from '../../../extended.module';
import { PromotionReportRoutingModule } from './promotion-report-routing.module';
import { PromotionReportComponent } from './promotion-report.component';

@NgModule({
  declarations: [
    PromotionReportComponent,
    DetailComponent,
    CreateComponent,
    PromotionReportComponent,
  ],
  imports: [
    CommonModule,
    PromotionReportRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule,
    AutoFormModule,
  ],
})
export class PromotionReportModule {}
