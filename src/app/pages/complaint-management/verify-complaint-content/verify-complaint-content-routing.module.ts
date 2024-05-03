import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { VerifyComplaintContentComponent } from './verify-complaint-content.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: VerifyComplaintContentComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class VerifyComplaintContentRoutingModule {}
