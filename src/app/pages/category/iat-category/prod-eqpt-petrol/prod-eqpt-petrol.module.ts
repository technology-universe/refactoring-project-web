import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdEqptPetrolRoutingModule } from './prod-eqpt-petrol-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    ProdEqptPetrolRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class ProdEqptPetrolModule { }
