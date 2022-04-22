import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { CreateComponent } from './create/create.component';
import { StageComponent } from './stage.component';
import { StageRoutingModule } from './stage-routing.module';

@NgModule({
  declarations: [CreateComponent, StageComponent],
  imports: [
    CommonModule,
    StageRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class StageModule { }
