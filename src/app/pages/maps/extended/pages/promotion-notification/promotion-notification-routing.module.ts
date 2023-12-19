import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PromotionNotificationComponent } from './promotion-notification.component';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { AuthGuard } from '@core/guard/auth.guard';
import { PromotionReportComponent } from './promotion-report/promotion-report.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      {
        path: '',
        component: PromotionNotificationComponent,
      },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'detail/:id', component: DetailComponent },
      {
        path: ':code/PromotionReport',
        canLoad: [AuthGuard],
        loadChildren: () =>
          import('./promotion-report/promotion-report.module').then(
            (m) => m.PromotionReportModule
          ),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PromotionNotificationRoutingModule {}
