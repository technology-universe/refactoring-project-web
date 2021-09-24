import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { ValueTargetRoutingModule } from './value-target-routing.module';
import { ValueTargetComponent } from './value-target.component';

@NgModule({
  declarations: [ValueTargetComponent],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ValueTargetRoutingModule
  ]
})
export class ValueTargetModule { }
