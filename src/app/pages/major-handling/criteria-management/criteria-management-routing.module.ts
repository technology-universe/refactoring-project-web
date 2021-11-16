import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CriteriaManagementComponent } from './criteria-management.component';
import { CriteriaConfigComponent } from './criteria-config/criteria-config.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: CriteriaManagementComponent },
  { path: 'config', canActivate: [AuthGuard], component: CriteriaConfigComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CriteriaManagementRoutingModule { }
