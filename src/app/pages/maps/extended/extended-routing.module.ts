import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ExtendedComponent } from './extended.component';

const routes: Routes = [
  { path: '', redirectTo: 'main', pathMatch: 'full' },
  { path: 'main', canActivate:[AuthGuard], component: ExtendedComponent },
  // { path: ':layerCode', canActivate:[AuthGuard], component: ExtendedComponent },
  // { path: ':layerCode/update/:id', canActivate:[AuthGuard], component: SelectionHeaderComponent },
  // { path: ':layerCode/create', canActivate:[AuthGuard], component: SelectionHeaderComponent },
  { path: 'CapacityManagDomestic', canLoad:[AuthGuard], loadChildren: () => import('./pages/capacity-mng-domestic/capacity-mng-domestic.module').then(m => m.CapacityMngDomesticModule) },
  { path: 'CapacityManagForeign', canLoad:[AuthGuard], loadChildren: () => import('./pages/capacity-mng-foreign/capacity-mng-foreign.module').then(m => m.CapacityMngForeignModule) },
  { path: 'SupportedDomesticEnt', canLoad:[AuthGuard], loadChildren: () => import('./pages/supported-domestic/supported-domestic.module').then(m => m.SupportedDomesticModule) },
  { path: 'SupportedForeignEnt', canLoad:[AuthGuard], loadChildren: () => import('./pages/supported-foreign/supported-foreign.module').then(m => m.SupportedForeignModule) },
  { path: 'CleanerProdEnt', canLoad:[AuthGuard], loadChildren: () => import('./pages/cleaner-prod/cleaner-prod.module').then(m => m.CleanerProdModule) },
  { path: 'FairsEventsTradePromoDomestic', canLoad:[AuthGuard], loadChildren: () => import('./pages/fairs-evt-domestic/fairs-evt-domestic.module').then(m => m.FairsEvtDomesticModule) },
  { path: 'FairsEventsTradePromoForeign', canLoad:[AuthGuard], loadChildren: () => import('./pages/fairs-evt-foreign/fairs-evt-foreign.module').then(m => m.FairsEvtForeignModule) },
  { path: 'Inspection', canLoad:[AuthGuard], loadChildren: () => import('./pages/inspection/inspection.module').then(m => m.InspectionModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExtendedRoutingModule { }
