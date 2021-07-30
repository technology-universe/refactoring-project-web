import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { PositionRoutingModule } from './position-routing.module';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    PositionRoutingModule
  ]
})
export class PositionModule { }
