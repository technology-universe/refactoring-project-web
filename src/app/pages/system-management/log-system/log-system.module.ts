import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LogSystemRoutingModule } from './log-system-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { LogSystemComponent } from './log-system.component';

@NgModule({
  declarations: [LogSystemComponent],
  imports: [
    CommonModule,
    LogSystemRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class LogSystemModule { }
