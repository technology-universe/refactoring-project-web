import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserRoutingModule } from './user-routing.module';
import { MainComponent } from './main/main.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { SharedModule } from '../../../shared/shared.module';
import { ReusedModule } from '../../../reused/reused.module';


@NgModule({
  declarations: [MainComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    UserRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class UserModule { }
