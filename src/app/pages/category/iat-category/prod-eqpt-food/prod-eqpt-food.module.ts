import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdEqptFoodRoutingModule } from './prod-eqpt-food-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    ProdEqptFoodRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class ProdEqptFoodModule { }
