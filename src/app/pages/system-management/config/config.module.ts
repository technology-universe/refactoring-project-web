import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConfigRoutingModule } from './config-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { ConfigComponent } from './config.component';


@NgModule({
  declarations: [ConfigComponent],
  imports: [
    CommonModule,
    ConfigRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ConfigModule { }
