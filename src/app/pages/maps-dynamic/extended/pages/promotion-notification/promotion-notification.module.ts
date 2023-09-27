import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { PromotionNotificationRoutingModule } from './promotion-notification-routing.module';
import { PromotionNotificationComponent } from './promotion-notification.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { ExtendedModule } from '../../extended.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [
    PromotionNotificationComponent,
    DetailComponent,
    CreateComponent,
  ],
  imports: [
    CommonModule,
    PromotionNotificationRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule,
    AutoFormModule,
  ],
})
export class PromotionNotificationModule {}
