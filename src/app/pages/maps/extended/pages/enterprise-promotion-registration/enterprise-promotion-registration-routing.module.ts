import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { EnterprisePromotionRegistrationComponent } from '@app/pages/maps/extended/pages/enterprise-promotion-registration/enterprise-promotion-registration.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      {
        path: '',
        component: EnterprisePromotionRegistrationComponent,
      },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'detail/:id', component: DetailComponent },
      {
        path: ':code/LocalPromotion',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./local-promotion/local-promotion.module').then(
            (m) => m.LocalPromotionModule
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EnterprisePromotionRegistrationRoutingModule { }
