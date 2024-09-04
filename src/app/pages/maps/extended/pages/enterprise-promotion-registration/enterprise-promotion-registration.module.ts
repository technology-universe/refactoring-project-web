import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExtendedModule } from '../../extended.module';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { EnterprisePromotionRegistrationRoutingModule } from './enterprise-promotion-registration-routing.module';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { EnterprisePromotionRegistrationComponent } from '@app/pages/maps/extended/pages/enterprise-promotion-registration/enterprise-promotion-registration.component';

@NgModule({
  declarations: [DetailComponent, CreateComponent,EnterprisePromotionRegistrationComponent],
  imports: [
    CommonModule,
    EnterprisePromotionRegistrationRoutingModule,
    SharedModule,
    ReusedModule,
    ExtendedModule,
    AutoFormModule,
  ]
})
export class EnterprisePromotionRegistrationModule { }
