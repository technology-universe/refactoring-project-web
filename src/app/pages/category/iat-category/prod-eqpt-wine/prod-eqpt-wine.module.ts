import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProdEqptWineRoutingModule } from './prod-eqpt-wine-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    ProdEqptWineRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class ProdEqptWineModule { }
