import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { PriceManageRoutingModule } from './price-manage-routing.module';
import { PriceManageComponent } from './price-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [PriceManageComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    PriceManageRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
  ],
})
export class PriceManageModule {}
