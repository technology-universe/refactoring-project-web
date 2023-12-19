import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { ProcessManagementComponent } from './process-management.component';
import { DetailComponent } from './detail/detail.component';
import { CriteriaDetailComponent } from './criteria-detail/criteria-detail.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: ProcessManagementComponent },
      { path: 'detail/:id', component: DetailComponent },
      { path: 'criteria-detail/:id', component: CriteriaDetailComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProcessManagementRoutingModule {}
