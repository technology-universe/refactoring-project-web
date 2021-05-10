import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProductSectorRoutingModule } from './product-sector-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [CreateComponent, MainComponent],
  imports: [
    CommonModule,
    ProductSectorRoutingModule,
    SharedModule,
    ReusedModule
  ]
})
export class ProductSectorModule { }
