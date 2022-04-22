import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MailRoutingModule } from './mail-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { ChangePasswordComponent } from './change-password/change-password.component';


@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent, ChangePasswordComponent],
  imports: [
    CommonModule,
    MailRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class MailModule { }
