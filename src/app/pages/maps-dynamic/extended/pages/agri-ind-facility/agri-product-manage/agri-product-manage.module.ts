import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { AgrialProductManageRoutingModule } from './agri-product-manage-routing.module';
import { AgrialProductManageComponent } from './agri-product-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';
import { ExtendedModule } from '../../../extended.module';

@NgModule({
  declarations: [
    AgrialProductManageComponent,
    DetailComponent,
    CreateComponent,
  ],
  imports: [
    CommonModule,
    AgrialProductManageRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule,
    ExtendedModule,
  ],
})
export class AgrialProductManageModule {}
