import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TokenUserRoutingModule } from './token-user-routing.module';
import { TokenUserComponent } from './token-user.component';
import { ReusedModule } from '@app/reused/reused.module';
import { SharedModule } from '@app/shared/shared.module';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { TokenInfoComponent } from './token-info/token-info.component';
import { CreateModalComponent } from './token-info/create-modal/create-modal.component';


@NgModule({
  declarations: [TokenUserComponent, CreateComponent, DetailComponent, TokenInfoComponent, CreateModalComponent],
  imports: [
    CommonModule,
    TokenUserRoutingModule,
    ReusedModule,
    SharedModule
  ]
})
export class TokenUserModule { }
