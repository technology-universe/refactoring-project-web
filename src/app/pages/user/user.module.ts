import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserRoutingModule } from './user-routing.module';
import { SharedModule } from '../../shared/shared.module';
import { ReusedModule } from '../../reused/reused.module';

import { MainComponent } from './main/main.component';
import { UpdateInforComponent } from './update-infor/update-infor.component';
import { UpdatePwdComponent } from './update-pwd/update-pwd.component';
import { ScheduleComponent } from './schedule/schedule.component';
import { TabWorkComponent } from './schedule/tab-work/tab-work.component';
import { TabDayOffComponent } from './schedule/tab-day-off/tab-day-off.component';

@NgModule({
  declarations: [MainComponent, UpdateInforComponent, UpdatePwdComponent, ScheduleComponent, TabWorkComponent, TabDayOffComponent],
  imports: [
    CommonModule,
    UserRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class UserModule { }
