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
import { StateAgencyComponent } from './shared-category/state-agency/state-agency.component';
import { DocumentTypeComponent } from './shared-category/document-type/document-type.component';
import { ProcessTimeComponent } from './shared-category/process-time/process-time.component';
import { AttachedFileTypeComponent } from './shared-category/attached-file-type/attached-file-type.component';
import { FileStatusComponent } from './shared-category/file-status/file-status.component';
import { EnterpriseComponent } from './shared-category/enterprise/enterprise.component';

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
        { path: 'shared/6', canActivate: [AuthGuard], component: StateAgencyComponent },
        { path: 'shared/7', canLoad:[AuthGuard], loadChildren: () => import('./shared-category/department/department.module').then(m => m.DepartmentModule)},
        { path: 'shared/8', canLoad:[AuthGuard], loadChildren: () => import('./shared-category/position/position.module').then(m => m.PositionModule)},
        { path: 'shared/9', canLoad:[AuthGuard], loadChildren: () => import('./shared-category/enterprise/enterprise.module').then(m => m.EnterpriseModule)},
        { path: 'shared/10', canActivate: [AuthGuard], component: FileStatusComponent },
        { path: 'shared/11', canLoad:[AuthGuard], loadChildren: () => import('./shared-category/administrative-formalities/administrative-formalities.module').then(m => m.AdministrativeFormalitiesModule)},
        { path: 'shared/12', canActivate: [AuthGuard], component: DocumentTypeComponent },
        { path: 'shared/13', canActivate: [AuthGuard], component: AttachedFileTypeComponent },
        { path: 'shared/14', canActivate: [AuthGuard], component: ProcessTimeComponent },
        { path: 'shared/15', canLoad:[AuthGuard], loadChildren: () => import('./shared-category/career/career.module').then(m => m.CareerModule) },

        { path: 'shared/:id', canActivate: [AuthGuard], component: SharedCategoryComponent },

        { path: 'industry-and-trade/1', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/economic-sector/economic-sector.module').then(m => m.EconomicSectorModule) },
        { path: 'industry-and-trade/2', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/product-sector/product-sector.module').then(m => m.ProductSectorModule) },
        { path: 'industry-and-trade/3', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/exim-good/exim-good.module').then(m => m.ExImGoodModule) },
        { path: 'industry-and-trade/4', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/business-admstr-unit-type/business-admstr-unit-type.module').then(m => m.BusinessAdmstrUnitTypeModule) },
        { path: 'industry-and-trade/5', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/ins-trade-sector/ins-trade-sector.module').then(m => m.InsTradeSectorModule) },
        //{ path: 'industry-and-trade/6', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/ins-trade-target/ins-trade-target.module').then(m => m.InsTradeTargetModule) },
        { path: 'industry-and-trade/6', canLoad: [AuthGuard], loadChildren: () => import('../indicators/target/target.module').then(m => m.TargetModule) },
        { path: 'industry-and-trade/7', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/exim-service/exim-service.module').then(m => m.ExImServiceModule) },
        { path: 'industry-and-trade/8', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/price-stabilized-good/price-stabilized-good.module').then(m => m.PriceStabilizedGoodModule) },
        { path: 'industry-and-trade/9', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/unit/unit.module').then(m => m.UnitModule) },
        { path: 'industry-and-trade/10', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-gas/prod-eqpt-gas.module').then(m => m.ProdEqptGasModule) },
        { path: 'industry-and-trade/11', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-chemical/prod-eqpt-chemical.module').then(m => m.ProdEqptChemicalModule) },
        { path: 'industry-and-trade/12', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-wine/prod-eqpt-wine.module').then(m => m.ProdEqptWineModule) },
        { path: 'industry-and-trade/13', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-electric/prod-eqpt-electric.module').then(m => m.ProdEqptElectricModule) },
        { path: 'industry-and-trade/14', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-food/prod-eqpt-food.module').then(m => m.ProdEqptFoodModule) },
        { path: 'industry-and-trade/15', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-petrol/prod-eqpt-petrol.module').then(m => m.ProdEqptPetrolModule) },
        { path: 'industry-and-trade/16', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-tobacco/prod-eqpt-tobacco.module').then(m => m.ProdEqptTobaccoModule) },
        { path: 'industry-and-trade/17', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/prod-eqpt-it/prod-eqpt-it.module').then(m => m.ProdEqptITModule) },
        { path: 'industry-and-trade/18', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/fresh-food/fresh-food.module').then(m => m.FreshFoodModule) },
        { path: 'industry-and-trade/19', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/product-quality/product-quality.module').then(m => m.ProductQualityModule) },
        { path: 'industry-and-trade/20', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/product-of-industry/product-of-industry.module').then(m => m.ProductOfIndustryModule) },
        { path: 'industry-and-trade/21', canLoad:[AuthGuard], loadChildren: () => import('./iat-category/promulgate-agency/promulgate-agency.module').then(m => m.PromulgateAgencyModule) },
        { path: 'industry-and-trade/22', canLoad:[AuthGuard], loadChildren: () => import('./iat-category/legal-document/legal-document.module').then(m => m.LegalDocModule) },
        { path: 'industry-and-trade/23', canLoad:[AuthGuard], loadChildren: () => import('./iat-category/support-industry/support-industry.module').then(m => m.SupportIndustryModule) },
        { path: 'industry-and-trade/24', canLoad:[AuthGuard], loadChildren: () => import('./iat-category/commodity-market/commodity-market.module').then(m => m.CommodityMarketModule) },
        { path: 'industry-and-trade/25', canLoad:[AuthGuard], loadChildren: () => import('./iat-category/chemistry/chemistry.module').then(m => m.ChemistryModule) },

        //{ path: 'industry-and-trade/:id', canActivate: [AuthGuard], component: IatCategoryComponent },
      ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CategoryRoutingModule { }
