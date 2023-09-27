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
    canActivate: [AuthGuard],
    component: PromotionNotificationComponent,
  },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
  {
    path: ':code/PromotionReport',
    canActivate: [AuthGuard],
    loadChildren: () =>
      import('./promotion-report/promotion-report.module').then(
        (m) => m.PromotionReportModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PromotionNotificationRoutingModule {}
