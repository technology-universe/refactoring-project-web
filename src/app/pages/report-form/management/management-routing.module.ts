import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagementComponent } from './management.component';
import { AdminGuard } from '@app/core/guard/admin.guard';
import { FormReportDesignComponent } from './form-report-design/form-report-design.component';
import { FormReportLoadComponent } from './form-report-load/form-report-load.component';
import { CreateComponent } from './create/create.component';
import { DetailComponent } from './detail/detail.component';

const routes: Routes = [
  { path: '', canActivate: [AdminGuard], component: ManagementComponent },
  { path: 'form-report-design/:code', canActivate:[AdminGuard], component: FormReportDesignComponent },
  { path: 'form-report-load/:code', canActivate:[AdminGuard], component: FormReportLoadComponent },
  { path: 'create', canActivate:[AdminGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AdminGuard], component: CreateComponent },
  { path: 'detail/:id', canActivate:[AdminGuard], component: DetailComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManagementRoutingModule { }
