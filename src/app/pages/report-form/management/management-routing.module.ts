import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagementComponent } from './management.component';
import { AdminGuard } from '@app/core/guard/admin.guard';
import { FormReportDesignComponent } from './form-report-design/form-report-design.component';
import { FormReportLoadComponent } from './form-report-load/form-report-load.component';

const routes: Routes = [
  { path: '', canActivate: [AdminGuard], component: ManagementComponent },
  { path: 'form-report-design', canActivate:[AdminGuard], component: FormReportDesignComponent },
  { path: 'form-report-load', canActivate:[AdminGuard], component: FormReportLoadComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManagementRoutingModule { }
