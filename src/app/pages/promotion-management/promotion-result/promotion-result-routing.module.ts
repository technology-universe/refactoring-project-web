import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { PromotionResultComponent } from '@app/pages/promotion-management/promotion-result/promotion-result.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: PromotionResultComponent,
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PromotionResultRoutingModule { }
