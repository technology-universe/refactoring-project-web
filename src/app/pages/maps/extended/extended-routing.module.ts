import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ExtendedComponent } from './extended.component';
import { MapComponent } from './reused/map/map.component';

const routes: Routes = [
  { path: '', redirectTo: 'main', pathMatch: 'full' },
  { path: 'main', canActivate: [AuthGuard], component: ExtendedComponent },
  {
    path: 'map-viewer/:extendedCode/:entCode',
    canActivate: [AuthGuard],
    component: MapComponent,
  },
  {
    path: 'SupportedDomesticEnt',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/supported-domestic/supported-domestic.module').then(
        (m) => m.SupportedDomesticModule
      ),
  },
  {
    path: 'SupportedForeignEnt',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/supported-foreign/supported-foreign.module').then(
        (m) => m.SupportedForeignModule
      ),
  },
  {
    path: 'CleanerProdEnt',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/cleaner-prod-ol/cleaner-prod.module').then(
        (m) => m.CleanerProdModule
      ),
  },
  {
    path: 'FairsEventsTradePromoDomestic',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/fairs-evt-domestic/fairs-evt-domestic.module').then(
        (m) => m.FairsEvtDomesticModule
      ),
  },
  {
    path: 'FairsEventsTradePromoForeign',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/fairs-evt-foreign/fairs-evt-foreign.module').then(
        (m) => m.FairsEvtForeignModule
      ),
  },
  {
    path: 'EnterprisesDPI',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/enterprise-dpi/enterprise-dpi.module').then(
        (m) => m.EnterpriseDpiModule
      ),
  },
  {
    path: 'AgrialIndustrialFacility',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/agri-ind-facility/agri-ind-facility.module').then(
        (m) => m.AgrialIndustrialFacilityModule
      ),
  },
  {
    path: 'PromotionNotification',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './pages/promotion-notification/promotion-notification.module'
      ).then((m) => m.PromotionNotificationModule),
  },
  {
    path: 'EnterprisePromotionRegistration',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './pages/enterprise-promotion-registration/enterprise-promotion-registration.module'
      ).then((m) => m.EnterprisePromotionRegistrationModule),
  },
  {
    path: 'SailorManage',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/sailor-manage/sailor-manage.module').then(
        (m) => m.SailorManageModule
      ),
  },
  {
    path: 'Artist',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/artist-manage/artist-manage.module').then(
        (m) => m.ArtistManageModule
      ),
  },
  // {
  //   path: 'Price',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import('./pages/price-manage/price-manage.module').then(
  //       (m) => m.PriceManageModule
  //     ),
  // },
  // {
  //   path: 'SampleContract',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import(
  //       './pages/sample-contract-manage/sample-contract-manage.module'
  //     ).then((m) => m.SampleContractManageModule),
  // },
  // {
  //   path: 'TechCompliance',
  //   canLoad: [AuthGuard],
  //   loadChildren: () =>
  //     import(
  //       './pages/tech-compliance-manage/tech-compliance-manage.module'
  //     ).then((m) => m.TechComplianceManageModule),
  // },
  {
    path: 'AgrialProductManage',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/agri-product-manage/agri-product-manage.module').then(
        (m) => m.AgrialProductManageModule
      ),
  },
  {
    path: 'IndustrialClusterEnt',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './pages/industrial-cluster-ent/industrial-cluster-ent.module'
      ).then((m) => m.ICEModule),
  },
  {
    path: 'ProductSelfDeclarationProfile',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import(
        './pages/product-self-declaration-profile/product-self-declaration-profile.module'
      ).then((m) => m.ProductSelfDeclarationProfileModule),
  },
  {
    path: 'dynamic-form',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/dynamic-form/dynamic-form.module').then(
        (m) => m.DynamicFormModule
      ),
  },
  {
    path: 'dynamic-form/:parentCode',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/dynamic-form/dynamic-form.module').then(
        (m) => m.DynamicFormModule
      ),
  },
  {
    path: 'dynamic-form/:parentCode/:parentObjCode',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/dynamic-form/dynamic-form.module').then(
        (m) => m.DynamicFormModule
      ),
  },
  {
    path: ':code',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/static-form/static-form.module').then(
        (m) => m.StaticFormModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExtendedRoutingModule {}
