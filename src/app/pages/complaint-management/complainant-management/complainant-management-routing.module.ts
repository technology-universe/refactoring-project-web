import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ComplainantManagementComponent } from './complainant-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ComplainantManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ComplainantManagementRoutingModule {}
