import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GroupObjClassRoutingModule } from './group-obj-class-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

@NgModule({
  declarations: [MainComponent, CreateComponent, DetailComponent],
  imports: [
    CommonModule,
    GroupObjClassRoutingModule,
    SharedModule,
    ReusedModule,
  ],
})
export class GroupObjClassModule {}
