import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { ReceivingCitizensRoutingModule } from './receiving-citizens-routing.module';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SharedModule,
    ReusedModule,
    ReceivingCitizensRoutingModule,
  ],
})
export class ReceivingCitizensModule {}
