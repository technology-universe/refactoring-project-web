import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LgspConnectRoutingModule } from './lgsp-connect-routing.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { LgspConnectComponent } from './lgsp-connect.component';

@NgModule({
  declarations: [LgspConnectComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    LgspConnectRoutingModule,
    ReusedModule,
    SharedModule
  ]
})
export class LgspConnectModule { }
