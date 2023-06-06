import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guard/auth.guard';
import { CreateComponent } from './create/create.component';
import { DesignComponent } from './design/design.component';
import { ReportFormManagementComponent } from './report-form-management.component';

const routes: Routes = [
  { path: '', canActivate: [AuthGuard], component: ReportFormManagementComponent },
  { path: 'create', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'update/:id', canActivate:[AuthGuard], component: CreateComponent },
  { path: 'design/:id', canActivate:[AuthGuard], component: DesignComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportFormManagementRoutingModule { }
