import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CleanerProdRoutingModule } from './cleaner-prod-routing.module';
import { CleanerProdComponent } from './cleaner-prod.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [CleanerProdComponent, DetailComponent, CreateComponent],
  imports: [
    CommonModule,
    CleanerProdRoutingModule
  ]
})
export class CleanerProdModule { }
