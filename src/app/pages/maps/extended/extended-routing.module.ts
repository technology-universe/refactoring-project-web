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
  { path: 'capacity-mng-domestic', canLoad:[AuthGuard], loadChildren: () => import('./pages/capacity-mng-domestic/capacity-mng-domestic.module').then(m => m.CapacityMngDomesticModule) },
  { path: 'capacity-mng-foreign', canLoad:[AuthGuard], loadChildren: () => import('./pages/capacity-mng-foreign/capacity-mng-foreign.module').then(m => m.CapacityMngForeignModule) },
  { path: 'cleaner-prod', canLoad:[AuthGuard], loadChildren: () => import('./pages/cleaner-prod/cleaner-prod.module').then(m => m.CleanerProdModule) },
  { path: 'fairs-evt-domestic', canLoad:[AuthGuard], loadChildren: () => import('./pages/fairs-evt-domestic/fairs-evt-domestic.module').then(m => m.FairsEvtDomesticModule) },
  { path: 'fairs-evt-foreign', canLoad:[AuthGuard], loadChildren: () => import('./pages/fairs-evt-foreign/fairs-evt-foreign.module').then(m => m.FairsEvtForeignModule) },
  { path: 'inspection', canLoad:[AuthGuard], loadChildren: () => import('./pages/inspection/inspection.module').then(m => m.InspectionModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExtendedRoutingModule { }
