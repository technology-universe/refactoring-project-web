import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CategoryComponent } from './category.component';
import { SharedCategoryComponent } from './shared-category/shared-category.component';
import { IatCategoryComponent } from './iat-category/iat-category.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { EthnicComponent } from './shared-category/ethnic/ethnic.component'
import { ReligionComponent } from './shared-category/religion/religion.component'

const routes: Routes = [
  {
      path: '',
      component: CategoryComponent,
      children: [

        { path: 'shared/gender', canLoad: [AuthGuard], loadChildren: () => import('./shared-category/gender-category/gender-category.module').then(m => m.GenderCategoryModule)},
        { path: 'shared/unit', canLoad: [AuthGuard], loadChildren: () => import('./shared-category/gender-category/gender-category.module').then(m => m.GenderCategoryModule)},
        { path: 'shared/nationality', canLoad: [AuthGuard], loadChildren: () => import('./shared-category/nationality-category/nationality-category.module').then(m => m.NationalityCategoryModule)},

        { path: 'shared/1', canLoad:[AuthGuard], loadChildren: () => import('./shared-category/administrative-unit/administrative-unit.module').then(m => m.AdministrativeUnitModule)},
        { path: 'shared/2', canActivate: [AuthGuard], component: EthnicComponent },
        { path: 'shared/3', canActivate: [AuthGuard], component: ReligionComponent },
        { path: 'shared/4', canLoad: [AuthGuard], loadChildren: () => import('./shared-category/gender-category/gender-category.module').then(m => m.GenderCategoryModule)},
        { path: 'shared/5', canLoad: [AuthGuard], loadChildren: () => import('./shared-category/nationality-category/nationality-category.module').then(m => m.NationalityCategoryModule)},
        
        { path: 'shared/:id', canActivate: [AuthGuard], component: SharedCategoryComponent },

        { path: 'industry-and-trade/:id', canActivate: [AuthGuard], component: IatCategoryComponent },
      ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CategoryRoutingModule { }
