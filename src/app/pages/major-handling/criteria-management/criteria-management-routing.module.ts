import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CriteriaManagementComponent } from './criteria-management.component';
import { CriteriaConfigComponent } from './criteria-config/criteria-config.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: CriteriaManagementComponent },
      { path: 'config', component: CriteriaConfigComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CriteriaManagementRoutingModule {}
