import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdEqptChemicalRoutingModule } from './prod-eqpt-chemical-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    ProdEqptChemicalRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class ProdEqptChemicalModule { }
