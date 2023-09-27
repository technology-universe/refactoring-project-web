import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductOfIndustryRoutingModule } from './product-of-industry-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';
import { TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { CreateComponent } from './create/create.component';
import { MainComponent } from './main/main.component';
import { HideComponent } from './hide/hide.component';

@NgModule({
  declarations: [CreateComponent, MainComponent, HideComponent],
  imports: [
    CommonModule,
    ProductOfIndustryRoutingModule,
    SharedModule,
    ReusedModule,
    TreeModule,
    TreeTableModule
  ]
})
export class ProductOfIndustryModule { }
