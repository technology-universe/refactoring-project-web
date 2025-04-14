import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AgrialIndustrialFacilityComponent } from './agri-ind-facility.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: AgrialIndustrialFacilityComponent },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'detail/:id', component: DetailComponent },
      {
        path: 'AgrialFundManage/:code',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./agri-fund-manage/agri-fund-manage.module').then(
            (m) => m.AgrialFundManageModule
          ),
      },
      {
        path: 'AgrialProductManage/:code',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./agri-product-manage/agri-product-manage.module').then(
            (m) => m.AgrialProductManageModule
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgrialIndustrialFacilityRoutingModule {}
