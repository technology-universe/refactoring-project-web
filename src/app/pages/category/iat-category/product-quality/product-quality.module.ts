import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductQualityRoutingModule } from './product-quality-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';

@NgModule({
  declarations: [MainComponent, CreateComponent],
  imports: [
    CommonModule,
    ProductQualityRoutingModule,
    SharedModule,
    ReusedModule,
  ]
})
export class ProductQualityModule { }
