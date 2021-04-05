import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserRoutingModule } from './user-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';

import { MainComponent } from './main/main.component';
import { UpdateInforComponent } from './update-infor/update-infor.component';
import { UpdatePwdComponent } from './update-pwd/update-pwd.component';

@NgModule({
  declarations: [MainComponent, UpdateInforComponent, UpdatePwdComponent],
  imports: [
    CommonModule,
    UserRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class UserModule { }
