import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CategoryComponent } from './category.component';
import { SharedCategoryComponent } from './shared-category/shared-category.component';
import { IatCategoryComponent } from './iat-category/iat-category.component';

const routes: Routes = [
  {
      path: '',
      component: CategoryComponent,
      children: [
        { path: 'shared/:id', component: SharedCategoryComponent },
        { path: 'industry-and-trade/:id', component: IatCategoryComponent },
      ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CategoryRoutingModule { }
