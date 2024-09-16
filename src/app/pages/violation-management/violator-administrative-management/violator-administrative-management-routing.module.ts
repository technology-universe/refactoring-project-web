import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { ViolatorAdministrativeManagementComponent } from '@app/pages/violation-management/violator-administrative-management/violator-administrative-management.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    component: ViolatorAdministrativeManagementComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ViolatorAdministrativeManagementRoutingModule { }
