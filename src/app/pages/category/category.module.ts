import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CategoryRoutingModule } from './category-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReusedModule } from '@reused/reused.module';

import { CategoryComponent } from './category.component';
import { SharedCategoryComponent } from './shared-category/shared-category.component';
import { IatCategoryComponent } from './iat-category/iat-category.component';
import {TranslateModule} from '@ngx-translate/core';
import { EthnicComponent } from './shared-category/ethnic/ethnic.component';
import { ReligionComponent } from './shared-category/religion/religion.component';

@NgModule({
  declarations: [CategoryComponent, SharedCategoryComponent, IatCategoryComponent, EthnicComponent, ReligionComponent],
  imports: [
    CommonModule,
    CategoryRoutingModule,
    SharedModule,
    ReusedModule,
    TranslateModule.forChild()
  ]
})
export class CategoryModule { }
