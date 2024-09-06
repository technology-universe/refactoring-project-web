import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { LocalPromotionRoutingModule } from './local-promotion-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ExtendedModule } from '../../../extended.module';
import { LocalPromotionComponent } from '@app/pages/maps/extended/pages/enterprise-promotion-registration/local-promotion/local-promotion.component';

@NgModule({
  declarations: [
    DetailComponent,
    CreateComponent,
    LocalPromotionComponent
  ],
  imports: [
    CommonModule,
    LocalPromotionRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule,
    AutoFormModule,
  ]
})
export class LocalPromotionModule { }
