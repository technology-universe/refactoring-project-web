import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdministrativeUnitRoutingModule } from './administrative-unit.routing.module'
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';


@NgModule({
  declarations: [MainComponent], // CreateComponent, DetailComponent
  imports: [
    CommonModule,
    AdministrativeUnitRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class AdministrativeUnitModule { }
