import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CategoryComponent } from './category.component';
import { SharedCategoryComponent } from './shared-category/shared-category.component';
import { IatCategoryComponent } from './iat-category/iat-category.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { EthnicComponent } from './shared-category/ethnic/ethnic.component';
import { ReligionComponent } from './shared-category/religion/religion.component';
import { GenderComponent } from './shared-category/gender/gender.component';
import { NationalityComponent } from './shared-category/nationality/nationality.component';
import { StateAgencyComponent } from './shared-category/state-agency/state-agency.component';
import { DocumentTypeComponent } from './shared-category/document-type/document-type.component';
import { ProcessTimeComponent } from './shared-category/process-time/process-time.component';
import { AttachedFileTypeComponent } from './shared-category/attached-file-type/attached-file-type.component';
import { FileStatusComponent } from './shared-category/file-status/file-status.component';

const routes: Routes = [
  {
    path: 'shared',
    canActivateChild: [AuthGuard],
    component: CategoryComponent,
    children: [
      { path: '', redirectTo: '1', pathMatch: 'full' },
      {
        path: '1',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './shared-category/administrative-unit/administrative-unit.module'
          ).then((m) => m.AdministrativeUnitModule),
      },
      { path: '2', component: EthnicComponent },
      { path: '3', component: ReligionComponent },
      { path: '4', component: GenderComponent },
      { path: '5', component: NationalityComponent },
      { path: '6', component: StateAgencyComponent },
      {
        path: '7',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./shared-category/department/department.module').then(
            (m) => m.DepartmentModule
          ),
      },
      {
        path: '8',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./shared-category/position/position.module').then(
            (m) => m.PositionModule
          ),
      },
      {
        path: '9',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./shared-category/enterprise/enterprise.module').then(
            (m) => m.EnterpriseModule
          ),
      },
      { path: '10', component: FileStatusComponent },
      {
        path: '11',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './shared-category/administrative-formalities/administrative-formalities.module'
          ).then((m) => m.AdministrativeFormalitiesModule),
      },
      {
        path: '12',
        component: DocumentTypeComponent,
      },
      {
        path: '13',
        component: AttachedFileTypeComponent,
      },
      { path: '14', component: ProcessTimeComponent },
      {
        path: '15',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./shared-category/career/career.module').then(
            (m) => m.CareerModule
          ),
      },
      {
        path: 'dyn/:code',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./shared-category/dynamic-form/dynamic-form.module').then(
            (m) => m.DynamicFormModule
          ),
      },

      {
        path: ':id',
        component: SharedCategoryComponent,
      },
    ],
  },
  {
    path: 'industry-and-trade',
    canActivateChild: [AuthGuard],
    component: CategoryComponent,
    children: [
      { path: '', redirectTo: '1', pathMatch: 'full' },
      {
        path: '1',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/economic-sector/economic-sector.module').then(
            (m) => m.EconomicSectorModule
          ),
      },
      {
        path: '2',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/product-sector/product-sector.module').then(
            (m) => m.ProductSectorModule
          ),
      },
      {
        path: '3',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/exim-good/exim-good.module').then(
            (m) => m.ExImGoodModule
          ),
      },
      {
        path: '4',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/business-admstr-unit-type/business-admstr-unit-type.module'
          ).then((m) => m.BusinessAdmstrUnitTypeModule),
      },
      {
        path: '5',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/ins-trade-sector/ins-trade-sector.module'
          ).then((m) => m.InsTradeSectorModule),
      },
      //{ path: '6', canLoad: [AuthGuard], loadChildren: () => import('./iat-category/ins-trade-target/ins-trade-target.module').then(m => m.InsTradeTargetModule) },
      {
        path: '6',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('../indicators/target/target.module').then(
            (m) => m.TargetModule
          ),
      },
      {
        path: '7',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/exim-service/exim-service.module').then(
            (m) => m.ExImServiceModule
          ),
      },
      {
        path: '8',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/price-stabilized-good/price-stabilized-good.module'
          ).then((m) => m.PriceStabilizedGoodModule),
      },
      {
        path: '9',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/unit/unit.module').then((m) => m.UnitModule),
      },
      {
        path: '10',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/prod-eqpt-gas/prod-eqpt-gas.module').then(
            (m) => m.ProdEqptGasModule
          ),
      },
      {
        path: '11',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/prod-eqpt-chemical/prod-eqpt-chemical.module'
          ).then((m) => m.ProdEqptChemicalModule),
      },
      {
        path: '12',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/prod-eqpt-wine/prod-eqpt-wine.module').then(
            (m) => m.ProdEqptWineModule
          ),
      },
      {
        path: '13',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/prod-eqpt-electric/prod-eqpt-electric.module'
          ).then((m) => m.ProdEqptElectricModule),
      },
      {
        path: '14',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/prod-eqpt-food/prod-eqpt-food.module').then(
            (m) => m.ProdEqptFoodModule
          ),
      },
      {
        path: '15',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/prod-eqpt-petrol/prod-eqpt-petrol.module'
          ).then((m) => m.ProdEqptPetrolModule),
      },
      {
        path: '16',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/prod-eqpt-tobacco/prod-eqpt-tobacco.module'
          ).then((m) => m.ProdEqptTobaccoModule),
      },
      {
        path: '17',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/prod-eqpt-it/prod-eqpt-it.module').then(
            (m) => m.ProdEqptITModule
          ),
      },
      {
        path: '18',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/fresh-food/fresh-food.module').then(
            (m) => m.FreshFoodModule
          ),
      },
      {
        path: '19',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/product-quality/product-quality.module').then(
            (m) => m.ProductQualityModule
          ),
      },
      {
        path: '20',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/product-of-industry/product-of-industry.module'
          ).then((m) => m.ProductOfIndustryModule),
      },
      {
        path: '21',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/promulgate-agency/promulgate-agency.module'
          ).then((m) => m.PromulgateAgencyModule),
      },
      {
        path: '22',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/legal-document/legal-document.module').then(
            (m) => m.LegalDocModule
          ),
      },
      {
        path: '23',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/support-industry/support-industry.module'
          ).then((m) => m.SupportIndustryModule),
      },
      {
        path: '24',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import(
            './iat-category/commodity-market/commodity-market.module'
          ).then((m) => m.CommodityMarketModule),
      },
      {
        path: '25',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/chemistry/chemistry.module').then(
            (m) => m.ChemistryModule
          ),
      },
      {
        path: '26',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/ins-field/ins-field.module').then(
            (m) => m.InsFieldModule
          ),
      },
      {
        path: '27',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/commer-field/commer-field.module').then(
            (m) => m.CommerFieldModule
          ),
      },
      {
        path: '28',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/energy-field/energy-field.module').then(
            (m) => m.EnergyFieldModule
          ),
      },

      {
        path: 'dyn/:code',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./iat-category/dynamic-form/dynamic-form.module').then(
            (m) => m.DynamicFormModule
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CategoryRoutingModule {}
