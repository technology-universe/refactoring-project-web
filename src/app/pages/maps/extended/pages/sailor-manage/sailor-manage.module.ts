import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { SailorManageRoutingModule } from './sailor-manage-routing.module';
import { SailorManageComponent } from './sailor-manage.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AutoFormModule } from '@app/reused/auto-form/auto-form.module';

@NgModule({
  declarations: [SailorManageComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    SailorManageRoutingModule,
    SharedModule,
    ReusedModule,
    AutoFormModule
  ]
})
export class SailorManageModule { }
