import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProvisionComponent } from './provision.component';
import { ProvideReportComponent } from './provide-report/provide-report.component';
import { AuthGuard } from '@app/core/guard/auth.guard';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: ProvisionComponent },
      { path: 'provide/:id', component: ProvideReportComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProvisionRoutingModule {}
