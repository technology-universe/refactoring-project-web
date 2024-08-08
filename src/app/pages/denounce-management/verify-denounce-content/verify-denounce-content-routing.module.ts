import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { VerifyDenounceContentComponent } from '@app/pages/denounce-management/verify-denounce-content/verify-denounce-content.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: VerifyDenounceContentComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VerifyDenounceContentRoutingModule { }
