import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { DetailDocumentComponent } from '@app/pages/promotion-management/promotion-result/detail-document/detail-document.component';
import { PromotionResultComponent } from '@app/pages/promotion-management/promotion-result/promotion-result.component';

const routes: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        component: PromotionResultComponent,
    },
    { path: ':id/:id2', component: DetailDocumentComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PromotionResultRoutingModule { }
