import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductSectorRoutingModule } from './product-sector-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { MainComponent } from './main/main.component';
import { CreateComponent } from './create/create.component';


@NgModule({
  declarations: [CreateComponent, MainComponent],
  imports: [
    CommonModule,
    ProductSectorRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule
  ]
})
export class ProductSectorModule { }
