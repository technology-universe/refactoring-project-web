import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagementComponent } from './management.component';
import { AdminGuard } from '@app/core/guard/admin.guard';
import { FormReportDesignComponent } from './form-report-design/form-report-design.component';
import { FormReportLoadComponent } from './form-report-load/form-report-load.component';
import { CreateComponent } from './create/create.component';
import { CreateComponent as FormCreateComponent } from './design/create/create.component';
import { DetailReportComponent } from '../reused/detail-report/detail-report.component';

const routes: Routes = [
  { path: '', canActivate: [AdminGuard], component: ManagementComponent },
  // { path: 'form-report-design/:id', canActivate:[AdminGuard], component: FormReportDesignComponent },
  { path: 'form-report-load/:id', canActivate:[AdminGuard], component: FormReportLoadComponent },
  { path: 'create', canActivate:[AdminGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AdminGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate:[AdminGuard], component: DetailReportComponent },
  { path: 'form-report-design/:id', canActivate:[AdminGuard], loadChildren: () => import('./design/design.module').then(m => m.DesignModule) },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManagementRoutingModule { }
