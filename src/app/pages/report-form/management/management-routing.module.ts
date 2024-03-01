import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagementComponent } from './management.component';
import { FormReportDesignComponent } from './form-report-design/form-report-design.component';
import { FormReportLoadComponent } from './form-report-load/form-report-load.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';
import { AuthGuard } from '@app/core/guard/auth.guard';
import { FormReportDynamicComponent } from '../reused/form-report-dynamic/form-report-dynamic.component';

const routes: Routes = [
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: '', component: ManagementComponent },
      { path: 'form-report-design/:id', component: FormReportDesignComponent },
      { path: 'form-report-load/:code', component: FormReportLoadComponent },
      {
        path: 'form-report-dynamic/:businessCode',
        component: FormReportDynamicComponent,
      },
      { path: 'create', component: CreateComponent },
      { path: 'update/:id', component: CreateComponent },
      { path: 'detail/:id', component: DetailComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ManagementRoutingModule {}
