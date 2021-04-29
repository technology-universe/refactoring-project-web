import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CategoryComponent } from './category.component';
import { SharedCategoryComponent } from './shared-category/shared-category.component';
import { IatCategoryComponent } from './iat-category/iat-category.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { EthnicComponent } from './shared-category/ethnic/ethnic.component'
import { ReligionComponent } from './shared-category/religion/religion.component'
import { GenderComponent } from './shared-category/gender/gender.component'
import { NationalityComponent } from './shared-category/nationality/nationality.component'
import { LegalDocumentTypeComponent } from './shared-category/legal-document-type/legal-document-type.component';
import { AdministrativeDocumentTypeComponent } from './shared-category/administrative-document-type/administrative-document-type.component';
import { StateAgencyComponent } from './shared-category/state-agency/state-agency.component';

const routes: Routes = [
  {
      path: '',
      component: CategoryComponent,
      children: [
        { path: 'shared/1', canLoad:[AuthGuard], loadChildren: () => import('./shared-category/administrative-unit/administrative-unit.module').then(m => m.AdministrativeUnitModule)},
        { path: 'shared/2', canActivate: [AuthGuard], component: EthnicComponent },
        { path: 'shared/3', canActivate: [AuthGuard], component: ReligionComponent },
        { path: 'shared/4', canActivate: [AuthGuard], component: GenderComponent },
        { path: 'shared/5', canActivate: [AuthGuard], component: NationalityComponent },

        { path: 'shared/12', canActivate: [AuthGuard], component: LegalDocumentTypeComponent },
        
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
