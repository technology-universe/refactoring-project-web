import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { MapComponent } from './reused/map/map.component';

const routes: Routes = [
  { path: '', redirectTo: 'AgrialIndustrialFacility', pathMatch: 'full' },
  {
    path: 'map-viewer/:extendedCode/:entCode',
    canActivate: [AuthGuard],
    component: MapComponent,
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
    path: 'fund',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/fund/fund.module').then((m) => m.FundModule),
  },
  {
    path: 'IPM_IndSupportPlan',
    canLoad: [AuthGuard],
    loadChildren: () =>
      import('./pages/ind-support-plan/ind-support-plan.module').then((m) => m.IndSupportPlanModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExtendedRoutingModule {}
