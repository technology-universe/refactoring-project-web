import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@app/shared/shared.module';
import { ReusedModule } from '@app/reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { CheckboxModule } from 'primeng/checkbox';
import { PromotionManagementModule } from '@app/pages/promotion-management/promotion-management.module';
import { PromotionResultRoutingModule } from '@app/pages/promotion-management/promotion-result/promotion-result-routing.module';
import { PromotionResultComponent } from '@app/pages/promotion-management/promotion-result/promotion-result.component';

@NgModule({
  declarations: [PromotionResultComponent],
  imports: [
    CommonModule,
    PromotionResultRoutingModule,
    PromotionManagementModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    CheckboxModule,
  ]
})
export class PromotionResultModule { }
