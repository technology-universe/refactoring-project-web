import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { DetailComponent } from './detail/detail.component';
import { CreateComponent } from './create/create.component';
import { PromotionReportComponent } from './promotion-report.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: PromotionReportComponent },
  { path: 'create', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate: [AuthGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate: [AuthGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PromotionReportRoutingModule {}
