import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design/design.component';
import { ReportFormManagementComponent } from './report-form-management.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: ReportFormManagementComponent },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'design/:id', component: DesignComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportFormManagementRoutingModule {}
