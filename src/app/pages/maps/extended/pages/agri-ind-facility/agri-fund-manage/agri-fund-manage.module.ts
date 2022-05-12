import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AgrialFundManageRoutingModule } from './agri-fund-manage-routing.module';
import { AgrialFundManageComponent } from './agri-fund-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [
    AgrialFundManageComponent,
    DetailComponent,
    CreateComponent
  ],
  imports: [
    CommonModule,
    AgrialFundManageRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class AgrialFundManageModule { }
