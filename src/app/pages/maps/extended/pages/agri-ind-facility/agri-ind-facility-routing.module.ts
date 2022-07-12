import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AgrialIndustrialFacilityComponent } from './agri-ind-facility.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { PlaceComponent } from './place-integrated/place.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: AgrialIndustrialFacilityComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  { path: 'place/:id', canActivate: [AuthGuard], component: PlaceComponent },
  { path: 'AgrialProductManage/:code', canLoad: [AuthGuard], loadChildren: () => import('./agri-product-manage/agri-product-manage.module').then(m => m.AgrialProductManageModule) },
  { path: 'AgrialFundManage/:code', canLoad: [AuthGuard], loadChildren: () => import('./agri-fund-manage/agri-fund-manage.module').then(m => m.AgrialFundManageModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgrialIndustrialFacilityRoutingModule { }
